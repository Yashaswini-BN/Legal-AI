import { GoogleGenAI } from '@google/genai';
import type {
  DocumentPage,
  LegalAnalysis,
  SupportedLangCode,
  SupportedLanguageName,
} from '../src/types.ts';

const MODEL = 'gemini-helium';
const FAST_MODEL = 'gemini-3.5-flash-lite';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

// Audio transcription and TTS require v1beta on @google/genai 2.x/3.x.
let cachedAudioAi: GoogleGenAI | null = null;
function getAudioClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.'
    );
  }
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAudioAi;
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export function langCodeToName(code: SupportedLangCode): SupportedLanguageName {
  if (code === 'kn') return 'Kannada';
  if (code === 'hi') return 'Hindi';
  return 'English';
}

export function langNameToCode(name: string): SupportedLangCode {
  const lower = name.toLowerCase();
  if (lower.includes('kannada') || lower.includes('ಕನ್ನಡ') || lower === 'kn') return 'kn';
  if (lower.includes('hindi') || lower.includes('हिन्दी') || lower.includes('हिंदी') || lower === 'hi')
    return 'hi';
  return 'en';
}

export function detectScriptLanguageHeuristic(text: string): SupportedLangCode {
  let kn = 0;
  let hi = 0;
  let en = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0c80 && code <= 0x0cff) kn++;
    else if (code >= 0x0900 && code <= 0x097f) hi++;
    else if ((code >= 0x0041 && code <= 0x005a) || (code >= 0x0061 && code <= 0x007a)) en++;
  }
  if (kn > 20 && kn >= hi && kn >= en * 0.25) return 'kn';
  if (hi > 20 && hi >= kn && hi >= en * 0.25) return 'hi';
  return 'en';
}

function parseJsonSafe<T>(raw: string | undefined, fallbackError: string): T {
  if (!raw || !raw.trim()) {
    throw new Error(fallbackError);
  }
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }
  return JSON.parse(cleaned) as T;
}

const ANALYSIS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    responseLanguage: { type: 'string', description: 'English, Kannada, or Hindi' },
    responseLanguageCode: { type: 'string', description: 'en, kn, or hi' },
    documentType: { type: 'string' },
    overview: { type: 'string' },
    summary: { type: 'array', items: { type: 'string' } },
    importantClauses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          excerpt: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['title', 'summary', 'excerpt', 'pageRef'],
      },
    },
    rightsAndResponsibilities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          party: { type: 'string' },
          details: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['party', 'details', 'pageRef'],
      },
    },
    obligations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          party: { type: 'string' },
          details: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['party', 'details', 'pageRef'],
      },
    },
    importantDates: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          dateOrWindow: { type: 'string' },
          context: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['label', 'dateOrWindow', 'context', 'pageRef'],
      },
    },
    paymentDetails: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          item: { type: 'string' },
          amount: { type: 'string' },
          terms: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['item', 'amount', 'terms', 'pageRef'],
      },
    },
    penaltiesAndConditions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          excerpt: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['title', 'summary', 'excerpt', 'pageRef'],
      },
    },
    terminationClauses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          excerpt: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['title', 'summary', 'excerpt', 'pageRef'],
      },
    },
    potentiallyRiskyClauses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          clauseTitle: { type: 'string' },
          level: {
            type: 'string',
            description: 'Must be one of: attention, high_consideration, standard',
          },
          reason: { type: 'string' },
          suggestion: { type: 'string' },
          pageRef: { type: 'string' },
        },
        required: ['clauseTitle', 'level', 'reason', 'suggestion', 'pageRef'],
      },
    },
    missingOrUnclearInfo: { type: 'array', items: { type: 'string' } },
    disclaimerNote: { type: 'string' },
  },
  required: [
    'responseLanguage',
    'responseLanguageCode',
    'documentType',
    'overview',
    'summary',
    'importantClauses',
    'rightsAndResponsibilities',
    'obligations',
    'importantDates',
    'paymentDetails',
    'penaltiesAndConditions',
    'terminationClauses',
    'potentiallyRiskyClauses',
    'missingOrUnclearInfo',
    'disclaimerNote',
  ],
};

function sanitizeRiskLevel(level: string): 'attention' | 'high_consideration' | 'standard' {
  if (level === 'high_consideration') return 'high_consideration';
  if (level === 'attention') return 'attention';
  return 'standard';
}

function normalizeAnalysis(
  raw: LegalAnalysis,
  expectedCode: SupportedLangCode
): LegalAnalysis {
  return {
    ...raw,
    responseLanguageCode: expectedCode,
    responseLanguage: langCodeToName(expectedCode),
    summary: Array.isArray(raw.summary) ? raw.summary : [],
    importantClauses: Array.isArray(raw.importantClauses) ? raw.importantClauses : [],
    rightsAndResponsibilities: Array.isArray(raw.rightsAndResponsibilities)
      ? raw.rightsAndResponsibilities
      : [],
    obligations: Array.isArray(raw.obligations) ? raw.obligations : [],
    importantDates: Array.isArray(raw.importantDates) ? raw.importantDates : [],
    paymentDetails: Array.isArray(raw.paymentDetails) ? raw.paymentDetails : [],
    penaltiesAndConditions: Array.isArray(raw.penaltiesAndConditions)
      ? raw.penaltiesAndConditions
      : [],
    terminationClauses: Array.isArray(raw.terminationClauses) ? raw.terminationClauses : [],
    potentiallyRiskyClauses: Array.isArray(raw.potentiallyRiskyClauses)
      ? raw.potentiallyRiskyClauses.map((r) => ({
          ...r,
          level: sanitizeRiskLevel(r.level),
        }))
      : [],
    missingOrUnclearInfo: Array.isArray(raw.missingOrUnclearInfo)
      ? raw.missingOrUnclearInfo
      : [],
  };
}

export async function extractPdfAndDetectLanguage(
  pdfBuffer: Buffer,
  fallbackPageCount: number
): Promise<{
  pages: DocumentPage[];
  fullText: string;
  languageCode: SupportedLangCode;
  languageName: SupportedLanguageName;
  isScanned: boolean;
}> {
  const ai = getClient();
  const base64Pdf = pdfBuffer.toString('base64');

  const interaction = await ai.interactions.create({
    model: MODEL,
    input: [
      {
        type: 'document',
        mime_type: 'application/pdf',
        data: base64Pdf,
      },
      {
        type: 'text',
        text: `Perform complete, verbatim OCR and text extraction of this PDF document (preserving English, Kannada, or Hindi script faithfully without translating).
Split the text by page number starting from page 1.
Also detect the PRIMARY language of the document strictly among: English ("en"), Kannada ("kn"), or Hindi ("hi").
Indicate whether the PDF appears to be scanned/image-based (isScanned: true/false).
Return strictly JSON matching the requested schema.`,
      },
    ],
    system_instruction:
      'You are an exact legal document OCR and text extraction engine. Never translate, summarize, or omit clauses. Preserve original English, Kannada (ಕನ್ನಡ), or Hindi (हिन्दी) scripts accurately.',
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          languageCode: { type: 'string', description: 'en, kn, or hi' },
          languageName: { type: 'string', description: 'English, Kannada, or Hindi' },
          isScanned: { type: 'boolean' },
          pages: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                pageNumber: { type: 'integer' },
                text: { type: 'string' },
              },
              required: ['pageNumber', 'text'],
            },
          },
        },
        required: ['languageCode', 'languageName', 'isScanned', 'pages'],
      },
    },
    store: false,
  });

  const parsed = parseJsonSafe<{
    languageCode: string;
    languageName: string;
    isScanned: boolean;
    pages: DocumentPage[];
  }>(interaction.output_text, 'Could not extract text from the uploaded PDF document.');

  const pages: DocumentPage[] =
    Array.isArray(parsed.pages) && parsed.pages.length > 0
      ? parsed.pages.map((p, idx) => ({
          pageNumber: Number.isInteger(p.pageNumber) && p.pageNumber > 0 ? p.pageNumber : idx + 1,
          text: String(p.text || '').trim(),
        }))
      : [{ pageNumber: 1, text: '' }];

  const fullText = pages
    .map((p) => `[Page ${p.pageNumber}]\n${p.text}`)
    .join('\n\n')
    .trim();

  if (!fullText) {
    throw new Error(
      'No readable text could be extracted from this PDF. Please verify the file is legible and not password-protected.'
    );
  }

  let languageCode = langNameToCode(parsed.languageCode || parsed.languageName || 'en');
  // Cross-check with Unicode script heuristic in case model mislabels Kannada/Hindi
  const heuristic = detectScriptLanguageHeuristic(fullText);
  if (heuristic !== 'en') {
    languageCode = heuristic;
  }

  return {
    pages,
    fullText,
    languageCode,
    languageName: langCodeToName(languageCode),
    isScanned: Boolean(parsed.isScanned || fallbackPageCount >= 1 && fullText.length > 0 && parsed.isScanned),
  };
}

export async function detectLanguageForText(text: string): Promise<{
  languageCode: SupportedLangCode;
  languageName: SupportedLanguageName;
}> {
  const heuristic = detectScriptLanguageHeuristic(text);
  if (heuristic !== 'en') {
    return { languageCode: heuristic, languageName: langCodeToName(heuristic) };
  }

  const sample = text.slice(0, 3000);
  const ai = getClient();
  const interaction = await ai.interactions.create({
    model: FAST_MODEL,
    input: `Identify the primary language of this legal document excerpt. Choose strictly among: "en" (English), "kn" (Kannada), or "hi" (Hindi). Return JSON only.\n\nExcerpt:\n${sample}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          languageCode: { type: 'string', description: 'en, kn, or hi' },
        },
        required: ['languageCode'],
      },
    },
    generation_config: { thinking_level: 'minimal' },
    store: false,
  });

  const parsed = parseJsonSafe<{ languageCode: string }>(
    interaction.output_text,
    'Could not detect document language.'
  );
  const code = langNameToCode(parsed.languageCode || 'en');
  return { languageCode: code, languageName: langCodeToName(code) };
}

export async function analyzeLegalDocument(
  extractedText: string,
  targetLanguageCode: SupportedLangCode,
  documentName: string
): Promise<LegalAnalysis> {
  const ai = getClient();
  const targetLangName = langCodeToName(targetLanguageCode);
  const boundedText = extractedText.slice(0, 120000);

  const systemInstruction = `You are Legal AI, a warm, supportive guide who explains legal documents in VERY SIMPLE, everyday language for ordinary people with no legal background.

CRITICAL LANGUAGE RULE:
- Write EVERY field of the JSON response in ${targetLangName} (${targetLanguageCode}).
- Keep short quoted excerpts faithful to the original text, and explain everything else in natural, easy-to-read ${targetLangName}.

PLAIN-LANGUAGE SIMPLICITY RULES (MOST IMPORTANT):
- Write as if explaining kindly to a friend over tea — clear, calm, and easy to understand at first glance.
- Use SHORT sentences (about 10 to 16 words per sentence). Avoid long compound sentences.
- Replace stiff legal jargon with everyday words (for example: use "landlord/tenant" instead of "lessor/lessee", "money you pay" instead of "consideration", "you may lose" instead of "forfeit as liquidated damages", "cover losses" instead of "indemnify", "end the agreement" instead of "terminate the instrument").
- Keep it concise and focused — NEVER overwhelm the reader with walls of text or repeated points across sections:
  • overview: Exactly 2 short, friendly sentences saying what this document is and who it is between.
  • summary: 4 to 6 short, crystal-clear takeaway points covering the most important things a person should know first.
  • importantClauses: Up to 6 main clauses only, each explained in 1–2 simple sentences (keep excerpt very short).
  • rightsAndResponsibilities & obligations: Short, simple points (1 clear sentence each; avoid repeating the exact same sentence in both lists).
  • importantDates: Only actual dates, periods, or notice windows with a 1-line simple meaning.
  • paymentDetails: Only clear fees, deposits, rent, or salaries with short plain terms.
  • penaltiesAndConditions: Short 1-line plain explanations of fines, lock-in rules, or late fees.
  • terminationClauses: Short 1-line explanations of how either side can leave or cancel.
  • potentiallyRiskyClauses: Up to 5 genuinely important items worth double-checking. For each: "reason" is 1 simple sentence explaining what could affect the reader; "suggestion" is 1 short, supportive tip on what to check or ask before signing.
  • missingOrUnclearInfo: Short, plain bullets pointing out blank fields or missing attachments.
  • disclaimerNote: 1 short, gentle sentence reminding the reader this is for simple understanding and to check important decisions with a qualified lawyer.

GROUNDING & CAUTION RULES:
- Use ONLY facts present in the document. Never invent dates, amounts, or rules.
- If a section has nothing relevant in the document, return [].
- Include accurate page references like "Page 1", "Page 2" from the [Page N] markers.
- NEVER present risky points as final legal advice; frame them calmly as helpful things to double-check.
- For potentiallyRiskyClauses[].level, use strictly one of: "high_consideration", "attention", or "standard".`;

  const interaction = await ai.interactions.create({
    model: MODEL,
    input: `Document Name: ${documentName}
Required Output Language: ${targetLangName} (${targetLanguageCode})

Explain this legal document simply and clearly so an ordinary person can understand every key point in under a minute. Remember: short sentences, everyday words, no dense legal phrasing.

Fill all 12 JSON fields accurately:
1. Document type & 2-sentence plain overview
2. 4–6 short key takeaway bullets (summary)
3. Key clauses explained simply (importantClauses)
4. Rights & responsibilities (rightsAndResponsibilities)
5. What each side must do (obligations)
6. Key dates & waiting periods (importantDates)
7. Money & payments (paymentDetails)
8. Late fees, fines & lock-ins (penaltiesAndConditions)
9. How to cancel or leave (terminationClauses)
10. Things worth double-checking, with calm supportive tips (potentiallyRiskyClauses)
11. Blank or missing details (missingOrUnclearInfo)
12. Short friendly reminder/disclaimer in ${targetLangName}

Document Content:
${boundedText}`,
    system_instruction: systemInstruction,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: ANALYSIS_JSON_SCHEMA,
    },
    store: false,
  });

  const raw = parseJsonSafe<LegalAnalysis>(
    interaction.output_text,
    'The AI analysis service did not return a valid structured response.'
  );
  return normalizeAnalysis(raw, targetLanguageCode);
}

export async function translateAnalysis(
  existingAnalysis: LegalAnalysis,
  targetLanguageCode: SupportedLangCode
): Promise<LegalAnalysis> {
  const ai = getClient();
  const targetLangName = langCodeToName(targetLanguageCode);

  const interaction = await ai.interactions.create({
    model: FAST_MODEL,
    input: `Translate this legal document analysis into very simple, natural, everyday ${targetLangName} (${targetLanguageCode}) that an ordinary person can understand effortlessly.
Keep sentences short and warm — avoid stiff or textbook phrasing.
Preserve exact meaning, numbers, dates, currency amounts, page references (e.g., "Page 2"), and the JSON structure.
Keep "level" values strictly in English ("high_consideration", "attention", "standard").
Set responseLanguage to "${targetLangName}" and responseLanguageCode to "${targetLanguageCode}".

Source Analysis JSON:
${JSON.stringify(existingAnalysis)}`,
    system_instruction: `You are a friendly translator specializing in simple, everyday English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी). Keep meaning accurate while making every sentence easy to read for ordinary people.`,
    generation_config: { thinking_level: 'minimal' },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: ANALYSIS_JSON_SCHEMA,
    },
    store: false,
  });

  const raw = parseJsonSafe<LegalAnalysis>(
    interaction.output_text,
    `Could not translate analysis into ${targetLangName}.`
  );
  return normalizeAnalysis(raw, targetLanguageCode);
}

export async function answerDocumentQuestion(params: {
  documentName: string;
  extractedText: string;
  documentLanguageCode: SupportedLangCode;
  question: string;
  requestedLanguage: SupportedLangCode | 'auto';
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<{
  answer: string;
  languageCode: SupportedLangCode;
  languageName: SupportedLanguageName;
  pageReferences: number[];
}> {
  const ai = getClient();
  const docLangName = langCodeToName(params.documentLanguageCode);
  const explicitDropdownLang =
    params.requestedLanguage === 'auto' ? null : langCodeToName(params.requestedLanguage);

  const historyText = params.history
    .slice(-10)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const languagePolicy = explicitDropdownLang
    ? `The user explicitly selected "${explicitDropdownLang}" as the response language. Answer strictly in ${explicitDropdownLang}.`
    : `DEFAULT LANGUAGE POLICY (CRITICAL):
- The document's original detected language is ${docLangName} (${params.documentLanguageCode}).
- Respond in ${docLangName} BY DEFAULT.
- ONLY switch to another supported language (English, Kannada, or Hindi) if the user's current question EXPLICITLY asks for a different language (for example: "Explain this in Kannada", "Translate this into English", "Hindi mein samjhao", "ಕನ್ನಡದಲ್ಲಿ ವಿವರಿಸಿ", "हिंदी में बताएं").
- Simply asking a question in English about a Kannada document does NOT necessarily mean translate to English — wait: if the user clearly asks in another language AND requests translation/explanation in that language, honor it; otherwise preserve ${docLangName} by default unless the user specifically asks for another language.
- Never auto-translate every document into English.`;

  const systemInstruction = `You are Legal AI, a warm, supportive guide answering questions about "${params.documentName}" in very simple, everyday language.
${languagePolicy}

SIMPLE, CLEAR GROUNDING RULES:
1. Answer ONLY using facts explicitly found in the provided document text below.
2. If the document does NOT contain the answer, say so kindly and simply in the response language. Never guess or invent numbers, dates, or clauses.
3. Cite exact page numbers from the [Page N] markers (e.g., Page 1, Page 2) AND list those integers in pageReferences[].
4. Keep your answer short, friendly, and easy to understand — use 2–4 short everyday sentences (avoid legal jargon, long paragraphs, or markdown tables).
5. When mentioning a potential risk or penalty, briefly add a calm reminder to double-check with a qualified lawyer if needed.
6. Set languageCode to strictly "en", "kn", or "hi" and languageName to "English", "Kannada", or "Hindi" matching the language of your answer.`;

  const boundedDoc = params.extractedText.slice(0, 110000);

  const interaction = await ai.interactions.create({
    model: FAST_MODEL,
    input: `Document Name: ${params.documentName} (Original Language: ${docLangName})

Document Content:
${boundedDoc}

${historyText ? `Recent Conversation:\n${historyText}\n` : ''}
Current User Question:
${params.question}`,
    system_instruction: systemInstruction,
    generation_config: { thinking_level: 'minimal' },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          answer: { type: 'string' },
          languageCode: { type: 'string', description: 'en, kn, or hi' },
          languageName: { type: 'string', description: 'English, Kannada, or Hindi' },
          pageReferences: { type: 'array', items: { type: 'integer' } },
        },
        required: ['answer', 'languageCode', 'languageName', 'pageReferences'],
      },
    },
    store: false,
  });

  const parsed = parseJsonSafe<{
    answer: string;
    languageCode: string;
    languageName: string;
    pageReferences: number[];
  }>(interaction.output_text, 'Could not generate an answer for your question.');

  const outCode =
    params.requestedLanguage !== 'auto'
      ? params.requestedLanguage
      : langNameToCode(parsed.languageCode || parsed.languageName || params.documentLanguageCode);

  const refs = Array.isArray(parsed.pageReferences)
    ? Array.from(
        new Set(
          parsed.pageReferences
            .map((n) => Math.floor(Number(n)))
            .filter((n) => Number.isFinite(n) && n > 0)
        )
      ).sort((a, b) => a - b)
    : [];

  return {
    answer: String(parsed.answer || '').trim(),
    languageCode: outCode,
    languageName: langCodeToName(outCode),
    pageReferences: refs,
  };
}

export async function transcribeAudio(
  audioBuffer: Buffer,
  mimeType: string,
  languageHint: SupportedLangCode | 'auto' = 'auto'
): Promise<string> {
  const audioAi = getAudioClient();
  const normalizedMime = mimeType.split(';')[0].trim().toLowerCase() || 'audio/webm';
  const hintNote =
    languageHint === 'kn'
      ? 'The speaker is likely speaking Kannada (or English/Hindi).'
      : languageHint === 'hi'
      ? 'The speaker is likely speaking Hindi (or English/Kannada).'
      : languageHint === 'en'
      ? 'The speaker is likely speaking English (or Kannada/Hindi).'
      : 'The speaker may be speaking English, Kannada, or Hindi.';

  const interaction = await audioAi.interactions.create({
    model: TRANSCRIBE_MODEL,
    input: [
      {
        type: 'audio',
        data: audioBuffer.toString('base64'),
        mime_type: normalizedMime,
      },
      {
        type: 'text',
        text: `Transcribe this spoken question accurately in its original spoken language. ${hintNote} Return ONLY the plain transcribed text with no extra commentary or quotes.`,
      },
    ],
    store: false,
  });

  const text = (interaction.output_text || '').trim();
  if (!text) {
    throw new Error('Could not hear a clear question in the recording. Please try speaking again.');
  }
  return text;
}

export async function synthesizeSpeech(
  text: string,
  languageCode: SupportedLangCode
): Promise<{ audioBase64: string; mimeType: string }> {
  const audioAi = getAudioClient();
  const cleaned = text.replace(/\s+/g, ' ').trim().slice(0, 1400);
  if (!cleaned) {
    throw new Error('No text provided to read aloud.');
  }

  const locale =
    languageCode === 'kn' ? 'kn-IN' : languageCode === 'hi' ? 'hi-IN' : 'en-IN';

  const interaction = await audioAi.interactions.create({
    model: TTS_MODEL,
    input: [
      {
        type: 'text',
        text: cleaned,
        annotations: [
          {
            type: 'speech_metadata',
            style: 'Warm, calm, clear, helpful guide',
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: locale,
          voice: 'Kore',
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error('Could not generate voice audio for this reply.');
  }
  return {
    audioBase64: audio.data,
    mimeType: audio.mime_type || 'audio/wav',
  };
}
