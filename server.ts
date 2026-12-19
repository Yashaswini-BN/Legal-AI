import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import mammoth from 'mammoth';
import multer from 'multer';
import { PDFDocument } from 'pdf-lib';
import { z } from 'zod';
import {
  createSession,
  deleteSession,
  hashPassword,
  requireAuth,
  verifyPassword,
  type AuthedRequest,
} from './server/auth.ts';
import { db, UPLOADS_DIR } from './server/db.ts';
import {
  analyzeLegalDocument,
  answerDocumentQuestion,
  detectLanguageForText,
  extractPdfAndDetectLanguage,
  langCodeToName,
  synthesizeSpeech,
  transcribeAudio,
  translateAnalysis,
} from './server/gemini.ts';
import { SAMPLE_DOCUMENTS } from './server/sampleData.ts';
import { generateSampleDocxBuffer } from './server/sampleDocx.ts';
import { generateSamplePdfBuffer, getSamplePdfFileName } from './server/samplePdf.ts';
import type {
  ChatMessage,
  DashboardStats,
  DocumentPage,
  LegalAnalysis,
  LegalDocumentDetail,
  LegalDocumentSummary,
  SupportedLangCode,
  SupportedLanguageName,
} from './src/types.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Reject unexpected cross-origin mutation payloads from untrusted origins if needed
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Only PDF (.pdf) and Word (.docx) documents are allowed.'));
      return;
    }
    if (file.mimetype && !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      // Allow octet-stream only if extension matched strictly
      if (file.mimetype !== 'application/octet-stream') {
        cb(new Error('Unsupported file MIME type. Please upload a valid PDF or DOCX file.'));
        return;
      }
    }
    cb(null, true);
  },
});

function resolveUploadPath(storedName: string): string {
  const safeBase = path.basename(storedName);
  const resolved = path.resolve(UPLOADS_DIR, safeBase);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid file path.');
  }
  return resolved;
}

function safeUnlink(storedName: string): void {
  try {
    const p = resolveUploadPath(storedName);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
    }
  } catch {
    // ignore cleanup error
  }
}

function sanitizeDisplayFileName(original: string): string {
  const base = path.basename(original).replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return base.slice(0, 180) || 'legal-document.pdf';
}

function logActivity(
  userId: string,
  documentId: string | null,
  documentName: string,
  action: string,
  language: SupportedLanguageName
): void {
  db.prepare(
    `INSERT INTO activity_logs (id, user_id, document_id, document_name, action, language, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    userId,
    documentId,
    documentName,
    action,
    language,
    new Date().toISOString()
  );
}

interface RawDocRow {
  id: string;
  user_id: string;
  original_name: string;
  stored_name: string;
  mime_type: string;
  file_size: number;
  page_count: number;
  detected_language: SupportedLanguageName;
  language_code: SupportedLangCode;
  is_scanned: number;
  extracted_text: string;
  pages_json: string;
  status: 'uploaded' | 'processing' | 'analysed' | 'error';
  error_message: string | null;
  analysis_json: string | null;
  translations_json: string;
  created_at: string;
  updated_at: string;
}

function mapSummary(row: RawDocRow): LegalDocumentSummary {
  let analysis: LegalAnalysis | null = null;
  let translations: Partial<Record<SupportedLangCode, LegalAnalysis>> = {};
  try {
    analysis = row.analysis_json ? (JSON.parse(row.analysis_json) as LegalAnalysis) : null;
  } catch {
    analysis = null;
  }
  try {
    translations = row.translations_json
      ? (JSON.parse(row.translations_json) as Partial<Record<SupportedLangCode, LegalAnalysis>>)
      : {};
  } catch {
    translations = {};
  }
  const availableTranslations = Object.keys(translations).filter((k) =>
    ['en', 'kn', 'hi'].includes(k)
  ) as SupportedLangCode[];

  return {
    id: row.id,
    originalName: row.original_name,
    mimeType: row.mime_type,
    fileSize: row.file_size,
    pageCount: row.page_count,
    detectedLanguage: row.detected_language,
    languageCode: row.language_code,
    isScanned: row.is_scanned === 1,
    status: row.status,
    errorMessage: row.error_message,
    documentType: analysis?.documentType ?? null,
    riskCount: analysis?.potentiallyRiskyClauses?.length ?? 0,
    clauseCount: analysis?.importantClauses?.length ?? 0,
    availableTranslations,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDetail(row: RawDocRow): LegalDocumentDetail {
  const summary = mapSummary(row);
  let pages: DocumentPage[] = [];
  let analysis: LegalAnalysis | null = null;
  let translations: Partial<Record<SupportedLangCode, LegalAnalysis>> = {};
  try {
    pages = JSON.parse(row.pages_json || '[]') as DocumentPage[];
  } catch {
    pages = [];
  }
  try {
    analysis = row.analysis_json ? (JSON.parse(row.analysis_json) as LegalAnalysis) : null;
  } catch {
    analysis = null;
  }
  try {
    translations = JSON.parse(row.translations_json || '{}') as Partial<
      Record<SupportedLangCode, LegalAnalysis>
    >;
  } catch {
    translations = {};
  }
  return {
    ...summary,
    extractedText: row.extracted_text,
    pages,
    analysis,
    translations,
  };
}

function splitDocxIntoPages(text: string): DocumentPage[] {
  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [{ pageNumber: 1, text: '' }];
  const paragraphs = cleaned.split(/\n{2,}/);
  const pages: DocumentPage[] = [];
  let buffer = '';
  let pageNum = 1;
  const TARGET_CHARS = 2400;

  for (const para of paragraphs) {
    const p = para.trim();
    if (!p) continue;
    if (buffer.length > 0 && buffer.length + p.length > TARGET_CHARS) {
      pages.push({ pageNumber: pageNum, text: buffer.trim() });
      pageNum++;
      buffer = p;
    } else {
      buffer = buffer ? `${buffer}\n\n${p}` : p;
    }
  }
  if (buffer.trim()) {
    pages.push({ pageNumber: pageNum, text: buffer.trim() });
  }
  return pages.length > 0 ? pages : [{ pageNumber: 1, text: cleaned }];
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    if (err.message.includes('API_KEY_INVALID') || err.message.includes('PERMISSION_DENIED')) {
      return 'The Gemini API key appears invalid or unauthorized. Please verify it in Settings > Secrets.';
    }
    if (err.message.includes('RESOURCE_EXHAUSTED') || err.message.includes('429')) {
      return 'API rate limit or quota reached. Please wait a moment and try again.';
    }
    return err.message;
  }
  return fallback;
}

// Validation schemas
const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().trim().email('Please enter a valid email address.').max(180),
    password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  preferredLanguage: z.enum(['auto', 'en', 'kn', 'hi']).optional(),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'New passwords do not match.',
    path: ['confirmNewPassword'],
  });

const translateSchema = z.object({
  targetLanguage: z.enum(['en', 'kn', 'hi']),
});

const chatSchema = z.object({
  question: z.string().trim().min(1, 'Please enter a question.').max(2000),
  requestedLanguage: z.enum(['auto', 'en', 'kn', 'hi']).optional().default('auto'),
});

const ttsSchema = z.object({
  text: z.string().trim().min(1, 'Text is required.').max(1500),
  language: z.enum(['en', 'kn', 'hi']).optional().default('en'),
});

const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
  'audio/mpeg',
  'audio/mp3',
  'audio/aac',
]);

const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const baseMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
    if (!baseMime || ALLOWED_AUDIO_MIMES.has(baseMime) || baseMime === 'application/octet-stream') {
      cb(null, true);
      return;
    }
    cb(new Error('Unsupported audio recording format.'));
  },
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  subject: z.string().trim().min(2, 'Subject is required.').max(180),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(3000),
});

// ========================
// HEALTH & PUBLIC ROUTES
// ========================

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/samples', (_req, res) => {
  const samples = SAMPLE_DOCUMENTS.map((d) => ({
    slug: d.slug,
    fileName: d.fileName,
    pdfFileName: getSamplePdfFileName(d),
    title: d.title,
    category: d.category,
    languageCode: d.languageCode,
    languageName: d.languageName,
    description: d.description,
  }));
  res.json({ samples });
});

async function sendSamplePdfResponse(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug || '');
  const found = SAMPLE_DOCUMENTS.find((d) => d.slug === slug);
  if (!found) {
    res.status(404).json({ error: 'Sample document not found.' });
    return;
  }
  try {
    const buffer = await generateSamplePdfBuffer(found);
    const pdfName = getSamplePdfFileName(found);
    const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${pdfName}"; filename*=UTF-8''${encodeURIComponent(pdfName)}`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch (err) {
    console.error('Failed to generate sample PDF:', err);
    res.status(500).json({ error: 'Could not generate sample PDF file.' });
  }
}

app.get('/api/samples/:slug/pdf', async (req, res) => {
  await sendSamplePdfResponse(req, res);
});

app.get('/api/samples/:slug', async (req, res) => {
  if (req.query.format === 'pdf') {
    await sendSamplePdfResponse(req, res);
    return;
  }
  const slug = String(req.params.slug || '');
  const found = SAMPLE_DOCUMENTS.find((d) => d.slug === slug);
  if (!found) {
    res.status(404).json({ error: 'Sample document not found.' });
    return;
  }
  try {
    const buffer = await generateSampleDocxBuffer(found);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${found.fileName}"; filename*=UTF-8''${encodeURIComponent(found.fileName)}`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Could not generate sample document file.' });
  }
});

app.post('/api/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact form data.' });
    return;
  }
  const { name, email, subject, message } = parsed.data;
  db.prepare(
    `INSERT INTO contact_messages (id, name, email, subject, message, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), name, email.toLowerCase(), subject, message, new Date().toISOString());
  res.status(201).json({
    ok: true,
    message: 'Thank you for reaching out. Your inquiry has been recorded.',
  });
});

// ========================
// AUTH ROUTES
// ========================

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email address already exists.' });
    return;
  }

  const userId = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = hashPassword(parsed.data.password);

  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, preferred_language, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'auto', ?, ?)`
  ).run(userId, parsed.data.name, email, passwordHash, now, now);

  const token = createSession(userId);
  res.status(201).json({
    token,
    user: {
      id: userId,
      name: parsed.data.name,
      email,
      preferredLanguage: 'auto',
      createdAt: now,
    },
  });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid credentials.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const row = db
    .prepare(
      `SELECT id, name, email, password_hash, preferred_language, created_at
       FROM users WHERE email = ?`
    )
    .get(email) as
    | {
        id: string;
        name: string;
        email: string;
        password_hash: string;
        preferred_language: 'en' | 'kn' | 'hi' | 'auto';
        created_at: string;
      }
    | undefined;

  if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email address or password.' });
    return;
  }

  const token = createSession(row.id);
  res.json({
    token,
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      preferredLanguage: row.preferred_language,
      createdAt: row.created_at,
    },
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email address.' });
    return;
  }
  // Never reveal whether the email exists in the database
  res.json({
    ok: true,
    message:
      'If an account matches that email, a password reset instruction request has been logged. In this preview environment without outbound email delivery configured, please use your registered credentials or create a new account.',
  });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res: Response) => {
  if (req.sessionToken) {
    deleteSession(req.sessionToken);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json({ user: req.user });
});

app.patch('/api/profile', requireAuth, (req: AuthedRequest, res: Response) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }
  const userId = req.user!.id;
  const preferredLanguage = parsed.data.preferredLanguage ?? req.user!.preferredLanguage;
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE users SET name = ?, preferred_language = ?, updated_at = ? WHERE id = ?`
  ).run(parsed.data.name, preferredLanguage, now, userId);

  res.json({
    user: {
      ...req.user!,
      name: parsed.data.name,
      preferredLanguage,
    },
  });
});

app.post('/api/profile/password', requireAuth, (req: AuthedRequest, res: Response) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
    return;
  }
  const userId = req.user!.id;
  const row = db
    .prepare(`SELECT password_hash FROM users WHERE id = ?`)
    .get(userId) as { password_hash: string } | undefined;

  if (!row || !verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  const newHash = hashPassword(parsed.data.newPassword);
  db.prepare(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`).run(
    newHash,
    new Date().toISOString(),
    userId
  );

  // Invalidate other sessions for safety while keeping current token active
  if (req.sessionToken) {
    db.prepare(`DELETE FROM sessions WHERE user_id = ? AND token != ?`).run(
      userId,
      req.sessionToken
    );
  }

  res.json({ ok: true, message: 'Password updated successfully.' });
});

// ========================
// DASHBOARD ROUTE
// ========================

app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docs = db
    .prepare(`SELECT * FROM documents WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(userId) as unknown as RawDocRow[];

  const totalRow = db
    .prepare(`SELECT COUNT(*) as total FROM documents WHERE user_id = ?`)
    .get(userId) as { total: number };
  const analysedRow = db
    .prepare(`SELECT COUNT(*) as total FROM documents WHERE user_id = ? AND status = 'analysed'`)
    .get(userId) as { total: number };

  const languagesDetected: Record<SupportedLanguageName, number> = {
    English: 0,
    Kannada: 0,
    Hindi: 0,
  };
  const langRows = db
    .prepare(
      `SELECT detected_language, COUNT(*) as cnt FROM documents WHERE user_id = ? GROUP BY detected_language`
    )
    .all(userId) as Array<{ detected_language: SupportedLanguageName; cnt: number }>;

  for (const r of langRows) {
    if (r.detected_language in languagesDetected) {
      languagesDetected[r.detected_language] = Number(r.cnt);
    }
  }

  const activityRows = db
    .prepare(
      `SELECT id, document_id, document_name, action, language, created_at
       FROM activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 8`
    )
    .all(userId) as Array<{
    id: string;
    document_id: string | null;
    document_name: string;
    action: string;
    language: SupportedLanguageName;
    created_at: string;
  }>;

  const payload: DashboardStats = {
    totalUploaded: Number(totalRow.total),
    totalAnalysed: Number(analysedRow.total),
    languagesDetected,
    recentDocuments: docs.slice(0, 6).map(mapSummary),
    recentActivity: activityRows.map((a) => ({
      id: a.id,
      documentId: a.document_id || '',
      documentName: a.document_name,
      action: a.action,
      language: a.language,
      timestamp: a.created_at,
    })),
  };

  res.json(payload);
});

// ========================
// DOCUMENT ROUTES
// ========================

app.get('/api/documents', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const rows = db
    .prepare(`SELECT * FROM documents WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId) as unknown as RawDocRow[];
  res.json({ documents: rows.map(mapSummary) });
});

app.post('/api/documents/upload', requireAuth, (req: AuthedRequest, res: Response) => {
  upload.single('file')(req, res, async (uploadErr: unknown) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'File exceeds the 15 MB maximum upload size.' });
        return;
      }
      res.status(400).json({
        error: uploadErr instanceof Error ? uploadErr.message : 'File upload failed.',
      });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Please select a PDF or DOCX document to upload.' });
      return;
    }

    const userId = req.user!.id;
    const originalName = sanitizeDisplayFileName(file.originalname);
    const ext = path.extname(originalName).toLowerCase();
    const mimeType =
      ext === '.docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf';
    const docId = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      const filePath = resolveUploadPath(file.filename);
      const buffer = fs.readFileSync(filePath);

      let pages: DocumentPage[] = [];
      let fullText = '';
      let languageCode: SupportedLangCode = 'en';
      let languageName: SupportedLanguageName = 'English';
      let isScanned = false;
      let pageCount = 1;

      if (ext === '.docx') {
        const result = await mammoth.extractRawText({ buffer });
        const rawText = (result.value || '').trim();
        if (!rawText) {
          throw new Error(
            'This DOCX file appears to be empty or contains only non-text images. Please upload a text-readable DOCX or PDF.'
          );
        }
        pages = splitDocxIntoPages(rawText);
        pageCount = pages.length;
        fullText = pages.map((p) => `[Page ${p.pageNumber}]\n${p.text}`).join('\n\n');
        const detected = await detectLanguageForText(fullText);
        languageCode = detected.languageCode;
        languageName = detected.languageName;
      } else {
        // Count PDF pages safely via pdf-lib if readable
        try {
          const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
          pageCount = Math.max(1, pdfDoc.getPageCount());
        } catch {
          pageCount = 1;
        }
        const extracted = await extractPdfAndDetectLanguage(buffer, pageCount);
        pages = extracted.pages;
        pageCount = Math.max(pageCount, pages.length);
        fullText = extracted.fullText;
        languageCode = extracted.languageCode;
        languageName = extracted.languageName;
        isScanned = extracted.isScanned;
      }

      db.prepare(
        `INSERT INTO documents (
          id, user_id, original_name, stored_name, mime_type, file_size,
          page_count, detected_language, language_code, is_scanned,
          extracted_text, pages_json, status, error_message, analysis_json,
          translations_json, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'uploaded', NULL, NULL, '{}', ?, ?)`
      ).run(
        docId,
        userId,
        originalName,
        file.filename,
        mimeType,
        file.size,
        pageCount,
        languageName,
        languageCode,
        isScanned ? 1 : 0,
        fullText,
        JSON.stringify(pages),
        now,
        now
      );

      logActivity(
        userId,
        docId,
        originalName,
        isScanned ? 'Uploaded & OCR extracted' : 'Uploaded & text extracted',
        languageName
      );

      const savedRow = db
        .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
        .get(docId, userId) as unknown as RawDocRow;

      res.status(201).json({ document: mapSummary(savedRow) });
    } catch (err) {
      safeUnlink(file.filename);
      const message = extractErrorMessage(err, 'Failed to process the uploaded document.');
      res.status(500).json({ error: message });
    }
  });
});

app.get('/api/documents/:id', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;
  const row = db
    .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as unknown as RawDocRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  res.json({ document: mapDetail(row) });
});

app.get('/api/documents/:id/file', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;
  const row = db
    .prepare(`SELECT original_name, stored_name, mime_type FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as
    | { original_name: string; stored_name: string; mime_type: string }
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  try {
    const filePath = resolveUploadPath(row.stored_name);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Original file is not available on disk.' });
      return;
    }
    res.setHeader('Content-Type', row.mime_type);
    const asciiFallback = row.original_name
      .replace(/[^\x20-\x7e]/g, '_')
      .replace(/["\\\r\n]/g, '') || 'document.pdf';
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(row.original_name)}`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(filePath);
  } catch {
    res.status(400).json({ error: 'Unable to read requested file.' });
  }
});

app.post('/api/documents/:id/analyse', requireAuth, async (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;
  const row = db
    .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as unknown as RawDocRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  // Always preserve original detected language by default
  const targetCode: SupportedLangCode = row.language_code;

  db.prepare(`UPDATE documents SET status = 'processing', error_message = NULL, updated_at = ? WHERE id = ? AND user_id = ?`).run(
    new Date().toISOString(),
    docId,
    userId
  );

  try {
    const analysis = await analyzeLegalDocument(
      row.extracted_text,
      targetCode,
      row.original_name
    );

    const translations: Partial<Record<SupportedLangCode, LegalAnalysis>> = {
      [targetCode]: analysis,
    };
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE documents
       SET status = 'analysed', analysis_json = ?, translations_json = ?, error_message = NULL, updated_at = ?
       WHERE id = ? AND user_id = ?`
    ).run(JSON.stringify(analysis), JSON.stringify(translations), now, docId, userId);

    logActivity(
      userId,
      docId,
      row.original_name,
      `Analysed document (${langCodeToName(targetCode)})`,
      langCodeToName(targetCode)
    );

    const updated = db
      .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
      .get(docId, userId) as unknown as RawDocRow;

    res.json({ document: mapDetail(updated) });
  } catch (err) {
    const msg = extractErrorMessage(err, 'Failed to analyse the document.');
    db.prepare(
      `UPDATE documents SET status = 'error', error_message = ?, updated_at = ? WHERE id = ? AND user_id = ?`
    ).run(msg, new Date().toISOString(), docId, userId);
    res.status(500).json({ error: msg });
  }
});

app.post('/api/documents/:id/translate', requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = translateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid target language. Choose en, kn, or hi.' });
    return;
  }

  const userId = req.user!.id;
  const docId = req.params.id;
  const targetCode = parsed.data.targetLanguage;

  const row = db
    .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as unknown as RawDocRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  if (!row.analysis_json) {
    res.status(400).json({ error: 'Please run document analysis before translating.' });
    return;
  }

  let translations: Partial<Record<SupportedLangCode, LegalAnalysis>> = {};
  try {
    translations = JSON.parse(row.translations_json || '{}') as Partial<
      Record<SupportedLangCode, LegalAnalysis>
    >;
  } catch {
    translations = {};
  }

  if (translations[targetCode]) {
    res.json({
      languageCode: targetCode,
      analysis: translations[targetCode],
      cached: true,
    });
    return;
  }

  try {
    const baseAnalysis = JSON.parse(row.analysis_json) as LegalAnalysis;
    const translated = await translateAnalysis(baseAnalysis, targetCode);
    translations[targetCode] = translated;

    db.prepare(
      `UPDATE documents SET translations_json = ?, updated_at = ? WHERE id = ? AND user_id = ?`
    ).run(JSON.stringify(translations), new Date().toISOString(), docId, userId);

    logActivity(
      userId,
      docId,
      row.original_name,
      `Translated explanation to ${langCodeToName(targetCode)}`,
      langCodeToName(targetCode)
    );

    res.json({
      languageCode: targetCode,
      analysis: translated,
      cached: false,
    });
  } catch (err) {
    const msg = extractErrorMessage(
      err,
      `Could not translate analysis to ${langCodeToName(targetCode)}.`
    );
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/documents/:id', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;
  const row = db
    .prepare(`SELECT original_name, stored_name, detected_language FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as
    | { original_name: string; stored_name: string; detected_language: SupportedLanguageName }
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  db.prepare(`DELETE FROM documents WHERE id = ? AND user_id = ?`).run(docId, userId);
  safeUnlink(row.stored_name);
  logActivity(userId, null, row.original_name, 'Deleted document', row.detected_language);

  res.json({ ok: true });
});

// ========================
// CHATBOT ROUTES
// ========================

app.get('/api/documents/:id/chat', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;

  const doc = db
    .prepare(`SELECT id FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId);
  if (!doc) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  const rows = db
    .prepare(
      `SELECT id, document_id, role, content, language, page_references_json, created_at
       FROM chat_messages WHERE document_id = ? AND user_id = ? ORDER BY created_at ASC`
    )
    .all(docId, userId) as Array<{
    id: string;
    document_id: string;
    role: 'user' | 'assistant';
    content: string;
    language: SupportedLanguageName;
    page_references_json: string;
    created_at: string;
  }>;

  const messages: ChatMessage[] = rows.map((r) => {
    let refs: number[] = [];
    try {
      refs = JSON.parse(r.page_references_json || '[]') as number[];
    } catch {
      refs = [];
    }
    return {
      id: r.id,
      documentId: r.document_id,
      role: r.role,
      content: r.content,
      language: r.language,
      pageReferences: refs,
      createdAt: r.created_at,
    };
  });

  res.json({ messages });
});

app.post('/api/documents/:id/chat', requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid message.' });
    return;
  }

  const userId = req.user!.id;
  const docId = req.params.id;
  const row = db
    .prepare(`SELECT * FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId) as unknown as RawDocRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }

  const historyRows = db
    .prepare(
      `SELECT role, content FROM chat_messages
       WHERE document_id = ? AND user_id = ?
       ORDER BY created_at DESC LIMIT 10`
    )
    .all(docId, userId) as Array<{ role: 'user' | 'assistant'; content: string }>;
  const history = historyRows.reverse();

  const userCreatedAt = new Date().toISOString();

  try {
    const result = await answerDocumentQuestion({
      documentName: row.original_name,
      extractedText: row.extracted_text,
      documentLanguageCode: row.language_code,
      question: parsed.data.question,
      requestedLanguage: parsed.data.requestedLanguage,
      history,
    });

    const userMsgId = crypto.randomUUID();
    const assistantMsgId = crypto.randomUUID();
    const assistantCreatedAt = new Date().toISOString();
    const insertStmt = db.prepare(
      `INSERT INTO chat_messages (id, document_id, user_id, role, content, language, page_references_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertStmt.run(
      userMsgId,
      docId,
      userId,
      'user',
      parsed.data.question,
      row.detected_language,
      '[]',
      userCreatedAt
    );
    insertStmt.run(
      assistantMsgId,
      docId,
      userId,
      'assistant',
      result.answer,
      result.languageName,
      JSON.stringify(result.pageReferences),
      assistantCreatedAt
    );

    const userMessage: ChatMessage = {
      id: userMsgId,
      documentId: docId,
      role: 'user',
      content: parsed.data.question,
      language: row.detected_language,
      pageReferences: [],
      createdAt: userCreatedAt,
    };
    const assistantMessage: ChatMessage = {
      id: assistantMsgId,
      documentId: docId,
      role: 'assistant',
      content: result.answer,
      language: result.languageName,
      pageReferences: result.pageReferences,
      createdAt: assistantCreatedAt,
    };

    res.json({ userMessage, assistantMessage });
  } catch (err) {
    console.error('Chat error:', err);
    const msg = extractErrorMessage(err, 'Failed to get an answer from the AI assistant.');
    res.status(500).json({ error: msg });
  }
});

app.post(
  '/api/chat/transcribe',
  requireAuth,
  (req: AuthedRequest, res: Response) => {
    audioUpload.single('audio')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const msg =
          uploadErr instanceof Error ? uploadErr.message : 'Could not process audio recording.';
        res.status(400).json({ error: msg });
        return;
      }
      if (!req.file || req.file.buffer.length === 0) {
        res.status(400).json({ error: 'No audio recording was received.' });
        return;
      }
      const rawHint = String(req.body?.languageHint || 'auto');
      const hint: SupportedLangCode | 'auto' =
        rawHint === 'en' || rawHint === 'kn' || rawHint === 'hi' ? rawHint : 'auto';
      try {
        const text = await transcribeAudio(
          req.file.buffer,
          req.file.mimetype || 'audio/webm',
          hint
        );
        res.json({ text });
      } catch (err) {
        console.error('Transcription error:', err);
        res.status(500).json({
          error: extractErrorMessage(err, 'Could not understand the audio. Please try again.'),
        });
      }
    });
  }
);

app.post('/api/chat/tts', requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = ttsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid speech request.' });
    return;
  }
  try {
    const audio = await synthesizeSpeech(parsed.data.text, parsed.data.language);
    res.json(audio);
  } catch (err) {
    console.error('TTS error:', err);
    res.status(500).json({
      error: extractErrorMessage(err, 'Could not generate voice playback for this answer.'),
    });
  }
});

app.delete('/api/documents/:id/chat', requireAuth, (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const docId = req.params.id;
  const doc = db
    .prepare(`SELECT id FROM documents WHERE id = ? AND user_id = ?`)
    .get(docId, userId);
  if (!doc) {
    res.status(404).json({ error: 'Document not found.' });
    return;
  }
  db.prepare(`DELETE FROM chat_messages WHERE document_id = ? AND user_id = ?`).run(docId, userId);
  res.json({ ok: true });
});

// Unknown API routes return JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  res.status(500).json({ error: message });
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Legal AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Legal AI server:', err);
  process.exit(1);
});
