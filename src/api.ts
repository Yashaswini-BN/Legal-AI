import type {
  ChatMessage,
  DashboardStats,
  LegalAnalysis,
  LegalDocumentDetail,
  LegalDocumentSummary,
  SupportedLangCode,
  User,
} from './types';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const errMsg =
      (data && typeof data.error === 'string' && data.error) ||
      `Request failed (${response.status}).`;
    throw new Error(errMsg);
  }
  return data as T;
}

export const api = {
  async register(payload: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<{ token: string; user: User }> {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async login(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: User }> {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(email: string): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async logout(): Promise<{ ok: boolean }> {
    return apiRequest('/api/auth/logout', { method: 'POST' });
  },

  async updateProfile(payload: {
    name: string;
    preferredLanguage: SupportedLangCode | 'auto';
  }): Promise<{ user: User }> {
    return apiRequest('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/profile/password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async submitContact(payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ ok: boolean; message: string }> {
    return apiRequest('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getDashboard(): Promise<DashboardStats> {
    return apiRequest('/api/dashboard');
  },

  async listDocuments(): Promise<{ documents: LegalDocumentSummary[] }> {
    return apiRequest('/api/documents');
  },

  async uploadDocument(file: File): Promise<{ document: LegalDocumentSummary }> {
    const form = new FormData();
    form.append('file', file);
    return apiRequest('/api/documents/upload', {
      method: 'POST',
      body: form,
    });
  },

  async getDocument(id: string): Promise<{ document: LegalDocumentDetail }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}`);
  },

  async fetchOriginalFileBlob(id: string): Promise<Blob> {
    const headers = new Headers();
    if (inMemoryToken) {
      headers.set('Authorization', `Bearer ${inMemoryToken}`);
    }
    const response = await fetch(`/api/documents/${encodeURIComponent(id)}/file`, {
      headers,
    });
    if (!response.ok) {
      throw new Error('Could not load original document file.');
    }
    return response.blob();
  },

  async analyseDocument(id: string): Promise<{ document: LegalDocumentDetail }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}/analyse`, {
      method: 'POST',
    });
  },

  async translateAnalysis(
    id: string,
    targetLanguage: SupportedLangCode
  ): Promise<{ languageCode: SupportedLangCode; analysis: LegalAnalysis; cached: boolean }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}/translate`, {
      method: 'POST',
      body: JSON.stringify({ targetLanguage }),
    });
  },

  async deleteDocument(id: string): Promise<{ ok: boolean }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async getChatMessages(id: string): Promise<{ messages: ChatMessage[] }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}/chat`);
  },

  async sendChatMessage(
    id: string,
    payload: { question: string; requestedLanguage: SupportedLangCode | 'auto' }
  ): Promise<{ userMessage: ChatMessage; assistantMessage: ChatMessage }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}/chat`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async clearChat(id: string): Promise<{ ok: boolean }> {
    return apiRequest(`/api/documents/${encodeURIComponent(id)}/chat`, {
      method: 'DELETE',
    });
  },

  async listSamples(): Promise<{ samples: import('./types').SampleDocumentSummary[] }> {
    return apiRequest('/api/samples');
  },

  async fetchSampleBlob(slug: string): Promise<Blob> {
    const response = await fetch(`/api/samples/${encodeURIComponent(slug)}`);
    if (!response.ok) {
      throw new Error('Could not download sample document.');
    }
    return response.blob();
  },

  async fetchSamplePdfBlob(slug: string): Promise<Blob> {
    const response = await fetch(`/api/samples/${encodeURIComponent(slug)}/pdf`);
    if (!response.ok) {
      throw new Error('Could not download sample PDF document.');
    }
    return response.blob();
  },

  async transcribeAudio(
    audioBlob: Blob,
    languageHint: SupportedLangCode | 'auto'
  ): Promise<{ text: string }> {
    const form = new FormData();
    const ext = audioBlob.type.includes('mp4')
      ? 'm4a'
      : audioBlob.type.includes('ogg')
      ? 'ogg'
      : audioBlob.type.includes('wav')
      ? 'wav'
      : 'webm';
    form.append('audio', audioBlob, `question.${ext}`);
    form.append('languageHint', languageHint);
    return apiRequest('/api/chat/transcribe', {
      method: 'POST',
      body: form,
    });
  },

  async synthesizeSpeech(
    text: string,
    language: SupportedLangCode
  ): Promise<{ audioBase64: string; mimeType: string }> {
    return apiRequest('/api/chat/tts', {
      method: 'POST',
      body: JSON.stringify({ text, language }),
    });
  },
};
