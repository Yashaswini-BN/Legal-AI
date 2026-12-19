export type SupportedLangCode = 'en' | 'kn' | 'hi';
export type SupportedLanguageName = 'English' | 'Kannada' | 'Hindi';

export interface User {
  id: string;
  name: string;
  email: string;
  preferredLanguage: SupportedLangCode | 'auto';
  createdAt: string;
}

export interface DocumentPage {
  pageNumber: number;
  text: string;
}

export interface AnalysisClause {
  title: string;
  summary: string;
  excerpt: string;
  pageRef: string;
}

export interface AnalysisPartyItem {
  party: string;
  details: string;
  pageRef: string;
}

export interface AnalysisDateItem {
  label: string;
  dateOrWindow: string;
  context: string;
  pageRef: string;
}

export interface AnalysisPaymentItem {
  item: string;
  amount: string;
  terms: string;
  pageRef: string;
}

export interface AnalysisRiskItem {
  clauseTitle: string;
  level: 'attention' | 'high_consideration' | 'standard';
  reason: string;
  suggestion: string;
  pageRef: string;
}

export interface LegalAnalysis {
  responseLanguage: SupportedLanguageName;
  responseLanguageCode: SupportedLangCode;
  documentType: string;
  overview: string;
  summary: string[];
  importantClauses: AnalysisClause[];
  rightsAndResponsibilities: AnalysisPartyItem[];
  obligations: AnalysisPartyItem[];
  importantDates: AnalysisDateItem[];
  paymentDetails: AnalysisPaymentItem[];
  penaltiesAndConditions: AnalysisClause[];
  terminationClauses: AnalysisClause[];
  potentiallyRiskyClauses: AnalysisRiskItem[];
  missingOrUnclearInfo: string[];
  disclaimerNote: string;
}

export interface LegalDocumentSummary {
  id: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  pageCount: number;
  detectedLanguage: SupportedLanguageName;
  languageCode: SupportedLangCode;
  isScanned: boolean;
  status: 'uploaded' | 'processing' | 'analysed' | 'error';
  errorMessage?: string | null;
  documentType?: string | null;
  riskCount: number;
  clauseCount: number;
  availableTranslations: SupportedLangCode[];
  createdAt: string;
  updatedAt: string;
}

export interface LegalDocumentDetail extends LegalDocumentSummary {
  extractedText: string;
  pages: DocumentPage[];
  analysis: LegalAnalysis | null;
  translations: Partial<Record<SupportedLangCode, LegalAnalysis>>;
}

export interface ChatMessage {
  id: string;
  documentId: string;
  role: 'user' | 'assistant';
  content: string;
  language: SupportedLanguageName;
  pageReferences: number[];
  createdAt: string;
}

export interface DashboardStats {
  totalUploaded: number;
  totalAnalysed: number;
  languagesDetected: Record<SupportedLanguageName, number>;
  recentDocuments: LegalDocumentSummary[];
  recentActivity: Array<{
    id: string;
    documentId: string;
    documentName: string;
    action: string;
    language: SupportedLanguageName;
    timestamp: string;
  }>;
}

export interface SampleDocumentSummary {
  slug: string;
  fileName: string;
  pdfFileName: string;
  title: string;
  category: string;
  languageCode: SupportedLangCode;
  languageName: SupportedLanguageName;
  description: string;
}

export type AppRoute =
  | 'home'
  | 'features'
  | 'how-it-works'
  | 'about'
  | 'contact'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'dashboard'
  | 'upload'
  | 'analysis'
  | 'chat'
  | 'history'
  | 'profile';

export const LANG_LABELS: Record<SupportedLangCode, { english: string; native: string }> = {
  en: { english: 'English', native: 'English' },
  kn: { english: 'Kannada', native: 'ಕನ್ನಡ' },
  hi: { english: 'Hindi', native: 'हिन्दी' },
};

export const LEGAL_DISCLAIMER =
  'Legal AI is an AI-powered document understanding and analysis tool. It provides general information and explanations for educational and informational purposes only. It does not replace professional legal advice, and AI-generated results should be verified by a qualified legal professional.';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
