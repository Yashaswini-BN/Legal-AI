import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  FileText,
  Loader2,
  Mic,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { api } from '../api';
import {
  LANG_LABELS,
  type ChatMessage,
  type LegalDocumentSummary,
  type SupportedLangCode,
} from '../types';

interface ChatViewProps {
  documents: LegalDocumentSummary[];
  selectedDocId: string | null;
  onSelectDoc: (id: string) => void;
  onOpenAnalysis: (id: string) => void;
  onGoUpload: () => void;
}

const SUGGESTED_QUESTIONS: Record<SupportedLangCode, string[]> = {
  en: [
    'Summarise this document simply.',
    'What are the key clauses?',
    'What are my responsibilities?',
    'What happens if I leave early?',
    'Explain the payment rules.',
    'Anything risky I should check?',
    'Explain this in Kannada.',
    'Explain this in Hindi.',
  ],
  kn: [
    'ಈ ದಾಖಲೆಯನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಿ.',
    'ಪ್ರಮುಖ ಷರತ್ತುಗಳು ಯಾವುವು?',
    'ನನ್ನ ಜವಾಬ್ದಾರಿಗಳು ಯಾವುವು?',
    'ಈ ಒಪ್ಪಂದವನ್ನು ರದ್ದುಗೊಳಿಸಿದರೆ ಏನಾಗುತ್ತದೆ?',
    'ಪಾವತಿ ನಿಯಮಗಳನ್ನು ವಿವರಿಸಿ.',
    'ನಾನು ಗಮನಿಸಬೇಕಾದ ಅಂಶಗಳು ಯಾವುವು?',
    'Translate this into English.',
    'Explain this in Hindi.',
  ],
  hi: [
    'इस दस्तावेज़ को सरल शब्दों में समझाएं।',
    'मुख्य शर्तें क्या हैं?',
    'मेरी ज़िम्मेदारियाँ क्या हैं?',
    'समझौता जल्दी छोड़ने पर क्या होगा?',
    'भुगतान के नियम बताएं।',
    'ध्यान देने लायक बातें क्या हैं?',
    'Translate this into English.',
    'Explain this in Kannada.',
  ],
};

function langNameToCode(name: string): SupportedLangCode {
  const lower = name.toLowerCase();
  if (lower.includes('kannada') || lower.includes('ಕನ್ನಡ')) return 'kn';
  if (lower.includes('hindi') || lower.includes('हिन्दी') || lower.includes('हिंदी')) return 'hi';
  return 'en';
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function ChatView({
  documents,
  selectedDocId,
  onSelectDoc,
  onOpenAnalysis,
  onGoUpload,
}: ChatViewProps) {
  const effectiveId = selectedDocId || documents[0]?.id || null;
  const activeDoc = documents.find((d) => d.id === effectiveId) || null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [input, setInput] = useState('');
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [requestedLang, setRequestedLang] = useState<SupportedLangCode | 'auto'>('auto');
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  // Voice chat state
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.src = '';
      audioPlayerRef.current = null;
    }
    setSpeakingId(null);
    setLoadingAudioId(null);
  };

  const cleanupRecorder = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setRecording(false);
    setRecordSeconds(0);
  };

  useEffect(() => {
    return () => {
      cleanupRecorder();
      stopAudioPlayback();
    };
  }, []);

  useEffect(() => {
    stopAudioPlayback();
    cleanupRecorder();
    setRequestedLang('auto');
    setConfirmClear(false);
    setError(null);
    if (!effectiveId) {
      setMessages([]);
      return;
    }
    let active = true;
    setLoadingHistory(true);
    api
      .getChatMessages(effectiveId)
      .then((res) => {
        if (active) setMessages(res.messages);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load chat history.');
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [effectiveId]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, transcribing]);

  const playMessageAudio = async (msg: ChatMessage) => {
    if (speakingId === msg.id || loadingAudioId === msg.id) {
      stopAudioPlayback();
      return;
    }
    stopAudioPlayback();
    setError(null);
    setLoadingAudioId(msg.id);
    try {
      const code = langNameToCode(msg.language);
      const { audioBase64, mimeType } = await api.synthesizeSpeech(msg.content, code);
      const player = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioPlayerRef.current = player;
      setLoadingAudioId(null);
      setSpeakingId(msg.id);
      player.onended = () => {
        if (audioPlayerRef.current === player) {
          audioPlayerRef.current = null;
          setSpeakingId(null);
        }
      };
      player.onerror = () => {
        if (audioPlayerRef.current === player) {
          audioPlayerRef.current = null;
          setSpeakingId(null);
        }
        setError('Could not play voice audio in this browser.');
      };
      await player.play();
    } catch (err) {
      setLoadingAudioId(null);
      setSpeakingId(null);
      setError(err instanceof Error ? err.message : 'Could not read answer aloud.');
    }
  };

  const sendQuestion = async (text: string, speakReply = false) => {
    const trimmed = text.trim();
    if (!effectiveId || !trimmed || sending) return;
    setError(null);
    setSending(true);
    setPendingQuestion(trimmed);
    setInput('');
    try {
      const res = await api.sendChatMessage(effectiveId, {
        question: trimmed,
        requestedLanguage: requestedLang,
      });
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      if (speakReply && autoSpeak) {
        void playMessageAudio(res.assistantMessage);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.');
      setInput(trimmed);
    } finally {
      setPendingQuestion(null);
      setSending(false);
    }
  };

  const handleToggleRecording = async () => {
    if (recording) {
      mediaRecorderRef.current?.stop();
      return;
    }
    if (sending || transcribing || !effectiveId) return;

    stopAudioPlayback();
    setError(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = chosenType
        ? new MediaRecorder(stream, { mimeType: chosenType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || chosenType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        cleanupRecorder();

        if (blob.size < 400) {
          setError('Recording was too short. Please tap the mic and speak your question.');
          return;
        }

        const hint: SupportedLangCode | 'auto' =
          requestedLang !== 'auto' ? requestedLang : activeDoc?.languageCode || 'auto';

        setTranscribing(true);
        api
          .transcribeAudio(blob, hint)
          .then((res) => {
            setTranscribing(false);
            if (res.text.trim()) {
              void sendQuestion(res.text.trim(), true);
            } else {
              setError('Could not hear a question. Please try again.');
            }
          })
          .catch((err) => {
            setTranscribing(false);
            setError(err instanceof Error ? err.message : 'Could not transcribe voice recording.');
          });
      };

      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 59) {
            mediaRecorderRef.current?.stop();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      cleanupRecorder();
      setError('Please allow microphone access in your browser to use voice chat.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input, false);
  };

  const handleClear = async () => {
    if (!effectiveId) return;
    stopAudioPlayback();
    setError(null);
    try {
      await api.clearChat(effectiveId);
      setMessages([]);
      setConfirmClear(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear conversation.');
    }
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  if (documents.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-14 text-center max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-[#F4EDE2] flex items-center justify-center mx-auto mb-4">
          <FileText className="w-6 h-6 text-[#14332C]" strokeWidth={1.5} />
        </div>
        <h1 className="text-lg font-semibold text-[#162622]">Upload a document to start chatting</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Ask questions by typing or speaking in English, Kannada, or Hindi.
        </p>
        <button
          type="button"
          onClick={onGoUpload}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] cursor-pointer"
        >
          Upload Document
        </button>
      </div>
    );
  }

  const suggestions = SUGGESTED_QUESTIONS[activeDoc?.languageCode || 'en'];

  return (
    <div className="flex flex-col h-[calc(100vh-11.5rem)] min-h-[540px] max-w-4xl mx-auto surface-card rounded-2xl overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-5 py-3.5 border-b border-slate-200/70 bg-[#F8F2E8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <select
            aria-label="Select document for chat"
            value={effectiveId || ''}
            onChange={(e) => onSelectDoc(e.target.value)}
            className="px-3 py-1.5 text-sm font-medium bg-white border border-slate-300/80 rounded-xl text-[#162622] max-w-xs outline-none focus:border-[#236B5E]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.originalName} ({d.detectedLanguage})
              </option>
            ))}
          </select>

          {activeDoc && (
            <button
              type="button"
              onClick={() => onOpenAnalysis(activeDoc.id)}
              className="text-xs font-semibold text-[#236B5E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Summary
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Response language"
            value={requestedLang}
            onChange={(e) => setRequestedLang(e.target.value as SupportedLangCode | 'auto')}
            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300/80 rounded-lg text-[#162622] outline-none focus:border-[#236B5E]"
          >
            <option value="auto">
              Auto ({activeDoc ? activeDoc.detectedLanguage : 'Doc'})
            </option>
            <option value="en">English</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="hi">हिन्दी</option>
          </select>

          <button
            type="button"
            onClick={() => {
              if (autoSpeak) stopAudioPlayback();
              setAutoSpeak((prev) => !prev);
            }}
            title={autoSpeak ? 'Auto-read voice replies is ON' : 'Auto-read voice replies is OFF'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-teal-50 text-[#236B5E] border-[#236B5E]/30'
                : 'bg-white text-slate-500 border-slate-200 hover:text-[#162622]'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Voice {autoSpeak ? 'On' : 'Off'}</span>
          </button>

          {messages.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              aria-label="Clear conversation"
              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                className="px-2 py-1 text-xs font-semibold text-white bg-red-700 rounded-md cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-md cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="px-5 py-2.5 bg-red-50 border-b border-red-200 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-4 bg-white">
        {loadingHistory ? (
          <div className="py-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#236B5E]" />
            Loading conversation...
          </div>
        ) : messages.length === 0 && !sending && !transcribing ? (
          <div className="max-w-xl mx-auto py-4 text-center space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#162622]">
                Ask by typing or voice
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Tap the mic to speak or pick a question below. Answers stay in{' '}
                <strong className="text-[#236B5E]">
                  {activeDoc ? LANG_LABELS[activeDoc.languageCode].english : 'English'}
                </strong>{' '}
                unless you ask for another language.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendQuestion(q, false)}
                  className="px-3.5 py-2.5 text-sm text-slate-700 bg-[#F8F2E8] border border-slate-200/80 rounded-xl hover:bg-white hover:border-[#C46A3C] hover:text-[#162622] transition-all cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isPlaying = speakingId === msg.id;
              const isLoadingAudio = loadingAudioId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-[#14332C] text-[#FCF8F1] shadow-sm'
                        : 'bg-[#F8F2E8] border border-slate-200/80 text-slate-800'
                    }`}
                  >
                    <p className="text-[14.5px] leading-[1.65] whitespace-pre-wrap">
                      {msg.content}
                    </p>
                    {msg.role === 'assistant' && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                        <div className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="font-medium text-slate-600">{msg.language}</span>
                          {msg.pageReferences.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                Page {msg.pageReferences.join(', ')}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => void playMessageAudio(msg)}
                            className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              isPlaying
                                ? 'text-[#236B5E] font-semibold'
                                : 'hover:text-[#162622]'
                            }`}
                          >
                            {isLoadingAudio ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#236B5E]" />
                                Loading
                              </>
                            ) : isPlaying ? (
                              <>
                                <Square className="w-3 h-3 fill-[#236B5E] text-[#236B5E]" />
                                Stop
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                Listen
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg)}
                            className="inline-flex items-center gap-1 hover:text-[#162622] cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#236B5E]" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {transcribing && (
              <div className="flex justify-end">
                <div className="rounded-2xl px-4 py-3 bg-[#14332C]/85 text-[#FCF8F1] text-sm flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E9A47F]" />
                  <span>Converting your voice to text...</span>
                </div>
              </div>
            )}
            {pendingQuestion && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-[#14332C] text-[#FCF8F1] shadow-sm opacity-90">
                  <p className="text-[14.5px] leading-[1.65] whitespace-pre-wrap">
                    {pendingQuestion}
                  </p>
                </div>
              </div>
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-[#F8F2E8] border border-slate-200/80 rounded-2xl px-4 py-3 text-sm text-slate-600 flex items-center gap-2.5">
                  <Loader2 className="w-4 h-4 animate-spin text-[#236B5E]" />
                  <span>Finding a simple answer in your document...</span>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Composer with Voice Mic Button */}
      <form
        onSubmit={handleSubmit}
        className="px-4 sm:px-5 py-3.5 border-t border-slate-200/70 bg-[#F8F2E8] flex items-center gap-2.5"
      >
        <button
          type="button"
          onClick={() => void handleToggleRecording()}
          disabled={sending || transcribing}
          aria-label={recording ? 'Stop recording' : 'Ask by voice'}
          title={recording ? 'Tap to stop and send' : 'Tap to speak your question'}
          className={`inline-flex items-center justify-center gap-1.5 h-11 rounded-xl font-semibold text-xs transition-all shrink-0 cursor-pointer disabled:opacity-50 ${
            recording
              ? 'px-3.5 bg-red-600 text-white hover:bg-red-700 shadow-sm'
              : 'w-11 bg-white border border-slate-300/90 text-[#14332C] hover:border-[#236B5E] hover:text-[#236B5E]'
          }`}
        >
          {recording ? (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="tabular-nums">{formatTimer(recordSeconds)}</span>
              <Square className="w-3 h-3 fill-white" />
            </>
          ) : (
            <Mic className="w-4 h-4" />
          )}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending || recording || transcribing}
          placeholder={
            recording
              ? 'Listening... tap the red button when finished'
              : transcribing
              ? 'Understanding your voice...'
              : activeDoc?.languageCode === 'kn'
              ? 'ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ...'
              : activeDoc?.languageCode === 'hi'
              ? 'लिखें या माइक दबाकर बोलें...'
              : 'Type or tap the mic to ask a question...'
          }
          className="flex-1 min-w-0 h-11 px-4 text-sm bg-white border border-slate-300/80 rounded-xl focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none disabled:opacity-60 transition-all"
        />

        <button
          type="submit"
          disabled={sending || recording || transcribing || !input.trim()}
          aria-label="Send message"
          className="inline-flex items-center justify-center gap-1.5 h-11 px-4 text-sm font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] disabled:opacity-50 transition-all shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4 text-[#E9A47F]" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
