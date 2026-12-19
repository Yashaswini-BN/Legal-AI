import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Globe,
  Info,
  Loader2,
  MessageSquare,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { api } from '../api';
import {
  formatDate,
  LANG_LABELS,
  LEGAL_DISCLAIMER,
  type LegalAnalysis,
  type LegalDocumentDetail,
  type LegalDocumentSummary,
  type SupportedLangCode,
} from '../types';

interface AnalysisViewProps {
  documents: LegalDocumentSummary[];
  selectedDocId: string | null;
  onSelectDoc: (id: string) => void;
  onOpenChat: (id: string) => void;
  onGoUpload: () => void;
  onDocumentsChanged: () => void;
}

type AnalysisTab = 'summary' | 'watch' | 'money' | 'details';

export function AnalysisView({
  documents,
  selectedDocId,
  onSelectDoc,
  onOpenChat,
  onGoUpload,
  onDocumentsChanged,
}: AnalysisViewProps) {
  const [detail, setDetail] = useState<LegalDocumentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [translatingTo, setTranslatingTo] = useState<SupportedLangCode | null>(null);
  const [activeLang, setActiveLang] = useState<SupportedLangCode>('en');
  const [activeTab, setActiveTab] = useState<AnalysisTab>('summary');
  const [expandedQuotes, setExpandedQuotes] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerTab, setViewerTab] = useState<'text' | 'pdf'>('text');
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const effectiveId = selectedDocId || documents[0]?.id || null;

  useEffect(() => {
    if (!effectiveId) {
      setDetail(null);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setActiveTab('summary');
    setExpandedQuotes({});
    api
      .getDocument(effectiveId)
      .then((res) => {
        if (!active) return;
        setDetail(res.document);
        setActiveLang(res.document.languageCode);
        setPdfBlobUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return null;
        });
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load document.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [effectiveId]);

  useEffect(() => {
    return () => {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    };
  }, [pdfBlobUrl]);

  const currentAnalysis: LegalAnalysis | null = useMemo(() => {
    if (!detail) return null;
    if (detail.translations[activeLang]) return detail.translations[activeLang]!;
    return detail.analysis;
  }, [detail, activeLang]);

  const handleRunAnalysis = async () => {
    if (!detail) return;
    setAnalysing(true);
    setError(null);
    try {
      const res = await api.analyseDocument(detail.id);
      setDetail(res.document);
      setActiveLang(res.document.languageCode);
      setActiveTab('summary');
      onDocumentsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setAnalysing(false);
    }
  };

  const handleSelectLanguage = async (target: SupportedLangCode) => {
    if (!detail || !detail.analysis) return;
    if (detail.translations[target] || (target === detail.languageCode && detail.analysis)) {
      setActiveLang(target);
      return;
    }
    setTranslatingTo(target);
    setError(null);
    try {
      const res = await api.translateAnalysis(detail.id, target);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              translations: {
                ...prev.translations,
                [target]: res.analysis,
              },
            }
          : prev
      );
      setActiveLang(target);
      onDocumentsChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setTranslatingTo(null);
    }
  };

  const handleLoadPdfPreview = async () => {
    if (!detail || detail.mimeType !== 'application/pdf') return;
    setViewerTab('pdf');
    if (pdfBlobUrl) return;
    setPdfLoading(true);
    try {
      const blob = await api.fetchOriginalFileBlob(detail.id);
      const url = URL.createObjectURL(blob);
      setPdfBlobUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load PDF preview.');
    } finally {
      setPdfLoading(false);
    }
  };

  const filteredPages = useMemo(() => {
    if (!detail) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return detail.pages;
    return detail.pages.filter((p) => p.text.toLowerCase().includes(q));
  }, [detail, searchQuery]);

  if (documents.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-14 text-center max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-[#F4EDE2] flex items-center justify-center mx-auto mb-4">
          <FileText className="w-6 h-6 text-[#14332C]" strokeWidth={1.5} />
        </div>
        <h1 className="text-lg font-semibold text-[#162622]">No documents yet</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Upload a PDF or Word document to get a simple, easy-to-read explanation.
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

  const watchCount =
    (currentAnalysis?.potentiallyRiskyClauses.length || 0) +
    (currentAnalysis?.missingOrUnclearInfo.length || 0);
  const moneyDateCount =
    (currentAnalysis?.paymentDetails.length || 0) +
    (currentAnalysis?.importantDates.length || 0);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Compact Top Bar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <select
          aria-label="Choose document"
          value={effectiveId || ''}
          onChange={(e) => onSelectDoc(e.target.value)}
          className="px-3.5 py-2 text-sm font-medium bg-white border border-slate-300/80 rounded-xl text-[#162622] sm:max-w-xs outline-none focus:border-[#236B5E]"
        >
          {documents.map((d) => (
            <option key={d.id} value={d.id}>
              {d.originalName} ({d.detectedLanguage})
            </option>
          ))}
        </select>

        {detail && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewerOpen(true);
                setViewerTab('text');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#162622] bg-white border border-slate-200 rounded-xl hover:bg-[#F4EDE2] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              Original
            </button>
            <button
              type="button"
              onClick={() => onOpenChat(detail.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#236B5E] bg-teal-50/80 border border-[#236B5E]/30 rounded-xl hover:bg-teal-100/70 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Ask AI
            </button>
            {currentAnalysis && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#E9A47F]" />
                Save PDF
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="no-print p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading && (
        <div className="surface-card rounded-2xl p-12 text-center">
          <Loader2 className="w-6 h-6 text-[#236B5E] animate-spin mx-auto mb-2.5" />
          <p className="text-sm text-slate-600">Loading your document...</p>
        </div>
      )}

      {!loading && detail && (
        <>
          {/* Clean Header + Language Toggle */}
          <section className="surface-card rounded-2xl p-5 sm:p-6 print-avoid-break">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-semibold text-[#162622] break-words">
                  {currentAnalysis?.documentType || detail.originalName}
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  {detail.originalName} · {LANG_LABELS[detail.languageCode].english} ·{' '}
                  {detail.pageCount} {detail.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                  {formatDate(detail.createdAt)}
                </p>
              </div>

              {detail.analysis && (
                <div className="no-print flex items-center gap-2 shrink-0">
                  <Globe className="w-4 h-4 text-[#236B5E] shrink-0" />
                  <div className="inline-flex items-center gap-0.5 p-1 bg-[#E8DFD1] rounded-xl">
                    {(['en', 'kn', 'hi'] as SupportedLangCode[]).map((code) => {
                      const isActive = activeLang === code;
                      const isTranslating = translatingTo === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          disabled={translatingTo !== null}
                          onClick={() => handleSelectLanguage(code)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                            isActive
                              ? 'bg-[#14332C] text-[#FCF8F1]'
                              : 'text-slate-700 hover:text-[#162622]'
                          }`}
                        >
                          {isTranslating && <Loader2 className="w-3 h-3 animate-spin" />}
                          {LANG_LABELS[code].native}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {!detail.analysis && (
              <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Ready to explain this document simply in{' '}
                  <strong className="text-[#162622]">{detail.detectedLanguage}</strong>.
                </p>
                <button
                  type="button"
                  disabled={analysing}
                  onClick={handleRunAnalysis}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] bg-[#B85729] rounded-xl hover:bg-[#9F4920] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {analysing && <Loader2 className="w-4 h-4 animate-spin" />}
                  {analysing ? 'Preparing simple summary...' : 'Explain This Document'}
                </button>
              </div>
            )}
          </section>

          {currentAnalysis && (
            <>
              {/* Calm 4-Tab Bar (hidden when printing so all sections print) */}
              <div
                role="tablist"
                aria-label="Document summary views"
                className="no-print flex items-center gap-1 p-1 bg-[#E2D7C7] rounded-xl overflow-x-auto"
              >
                {(
                  [
                    { id: 'summary', label: 'Simple Summary' },
                    {
                      id: 'watch',
                      label: watchCount > 0 ? `Watch Out (${watchCount})` : 'Watch Out',
                    },
                    { id: 'money', label: 'Money & Dates' },
                    { id: 'details', label: 'More Details' },
                  ] as Array<{ id: AnalysisTab; label: string }>
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 min-w-fit px-4 py-2 text-[13px] font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#14332C] text-[#FCF8F1] shadow-sm'
                          : 'text-slate-700 hover:text-[#162622]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: Simple Summary (Default — calm, friendly, scannable) */}
              <div className={activeTab === 'summary' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                <section className="surface-card rounded-2xl p-6 sm:p-7 space-y-5 print-avoid-break">
                  <div>
                    <h2 className="text-xs font-semibold text-[#236B5E] uppercase tracking-wide mb-2">
                      In Short
                    </h2>
                    <p className="text-[16px] text-[#162622] leading-[1.7]">
                      {currentAnalysis.overview}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3.5">
                      Key Points to Know
                    </h3>
                    <ul className="space-y-3">
                      {currentAnalysis.summary.map((point, i) => (
                        <li key={i} className="flex items-start gap-3 text-[15px] text-slate-700 leading-[1.65]">
                          <CheckCircle2 className="w-4 h-4 text-[#236B5E] shrink-0 mt-1" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Quick 3-Card Jump Strip */}
                <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('watch')}
                    className="surface-card surface-card-hover rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <div className="text-xs text-slate-500">Watch Out For</div>
                      <div className="text-lg font-semibold text-[#162622] tabular-nums">
                        {watchCount} {watchCount === 1 ? 'item' : 'items'}
                      </div>
                    </div>
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('money')}
                    className="surface-card surface-card-hover rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <div className="text-xs text-slate-500">Money &amp; Dates</div>
                      <div className="text-lg font-semibold text-[#162622] tabular-nums">
                        {moneyDateCount} {moneyDateCount === 1 ? 'item' : 'items'}
                      </div>
                    </div>
                    <Wallet className="w-5 h-5 text-[#236B5E] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenChat(detail.id)}
                    className="surface-card surface-card-hover rounded-xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer bg-[#14332C] border-[#C46A3C]/30"
                  >
                    <div>
                      <div className="text-xs text-slate-300">Still confused?</div>
                      <div className="text-sm font-semibold text-[#E9A47F] mt-0.5">
                        Ask a question
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#E9A47F] shrink-0" />
                  </button>
                </div>

                {/* Friendly Refresh Note for older dense analyses */}
                <div className="no-print flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#E8DFD1]/70 text-xs text-slate-600">
                  <span className="flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-[#236B5E] shrink-0" />
                    Want a simpler rewrite of this summary?
                  </span>
                  <button
                    type="button"
                    disabled={analysing}
                    onClick={handleRunAnalysis}
                    className="font-semibold text-[#14332C] underline underline-offset-4 hover:text-[#236B5E] whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    {analysing ? 'Simplifying...' : 'Re-run simply'}
                  </button>
                </div>
              </div>

              {/* TAB 2: Watch Out For (Risks + Missing Details) */}
              <div className={activeTab === 'watch' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                <section className="surface-card rounded-2xl p-6 space-y-4 print-avoid-break">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-base font-semibold text-[#162622]">
                        Things Worth Checking Before You Sign
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Helpful points to review — not formal legal advice.
                      </p>
                    </div>
                  </div>

                  {currentAnalysis.potentiallyRiskyClauses.length === 0 ? (
                    <p className="text-sm text-slate-500 pt-2">
                      Nothing unusual stood out in this document.
                    </p>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {currentAnalysis.potentiallyRiskyClauses.map((risk, i) => {
                        const badge =
                          risk.level === 'high_consideration'
                            ? { text: 'Important', cls: 'bg-red-50 text-red-800' }
                            : risk.level === 'attention'
                            ? { text: 'Worth checking', cls: 'bg-amber-50 text-amber-900' }
                            : { text: 'Good to know', cls: 'bg-teal-50 text-[#236B5E]' };
                        return (
                          <div
                            key={i}
                            className="p-4 rounded-xl bg-[#F8F2E8] border border-slate-200/75 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#162622]">
                                {risk.clauseTitle}
                              </h3>
                              <span className="flex items-center gap-2 text-[11px]">
                                <span className={`px-2 py-0.5 rounded-md font-semibold ${badge.cls}`}>
                                  {badge.text}
                                </span>
                                {risk.pageRef && (
                                  <span className="font-mono text-slate-500">{risk.pageRef}</span>
                                )}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed">{risk.reason}</p>
                            <p className="text-xs text-[#236B5E] font-medium pt-0.5">
                              Tip: {risk.suggestion}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {currentAnalysis.missingOrUnclearInfo.length > 0 && (
                  <section className="surface-card rounded-2xl p-6 space-y-3 print-avoid-break">
                    <h2 className="text-base font-semibold text-[#162622]">
                      Blank or Unclear Parts
                    </h2>
                    <ul className="space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                      {currentAnalysis.missingOrUnclearInfo.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {/* TAB 3: Money, Dates & Rules */}
              <div className={activeTab === 'money' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <section className="surface-card rounded-2xl p-6 print-avoid-break">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                      <Wallet className="w-4 h-4 text-[#236B5E]" />
                      Money &amp; Payments
                    </h2>
                    {currentAnalysis.paymentDetails.length === 0 ? (
                      <p className="mt-4 text-sm text-slate-500">No payment amounts listed.</p>
                    ) : (
                      <div className="mt-2 divide-y divide-slate-100">
                        {currentAnalysis.paymentDetails.map((p, i) => (
                          <div key={i} className="py-3">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-[#162622]">{p.item}</span>
                              <span className="text-sm font-semibold text-[#236B5E] tabular-nums shrink-0">
                                {p.amount}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                              {p.terms} {p.pageRef ? `(${p.pageRef})` : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="surface-card rounded-2xl p-6 print-avoid-break">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                      <Calendar className="w-4 h-4 text-[#A54C24]" />
                      Important Dates
                    </h2>
                    {currentAnalysis.importantDates.length === 0 ? (
                      <p className="mt-4 text-sm text-slate-500">No dates or deadlines listed.</p>
                    ) : (
                      <div className="mt-2 divide-y divide-slate-100">
                        {currentAnalysis.importantDates.map((d, i) => (
                          <div key={i} className="py-3">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-[#162622]">{d.label}</span>
                              <span className="text-xs font-mono text-slate-500 shrink-0">
                                {d.pageRef}
                              </span>
                            </div>
                            <div className="mt-0.5 text-sm font-medium text-[#236B5E]">
                              {d.dateOrWindow}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                              {d.context}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>

                {(currentAnalysis.penaltiesAndConditions.length > 0 ||
                  currentAnalysis.terminationClauses.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {currentAnalysis.penaltiesAndConditions.length > 0 && (
                      <section className="surface-card rounded-2xl p-6 print-avoid-break">
                        <h2 className="text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                          Fees &amp; Penalties
                        </h2>
                        <ul className="mt-3 space-y-2.5">
                          {currentAnalysis.penaltiesAndConditions.map((c, i) => (
                            <li key={i} className="text-sm text-slate-700 leading-relaxed">
                              <strong className="text-[#162622]">{c.title}:</strong> {c.summary}{' '}
                              {c.pageRef && (
                                <span className="text-xs font-mono text-slate-400">
                                  ({c.pageRef})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {currentAnalysis.terminationClauses.length > 0 && (
                      <section className="surface-card rounded-2xl p-6 print-avoid-break">
                        <h2 className="text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                          How to Cancel or Leave
                        </h2>
                        <ul className="mt-3 space-y-2.5">
                          {currentAnalysis.terminationClauses.map((c, i) => (
                            <li key={i} className="text-sm text-slate-700 leading-relaxed">
                              <strong className="text-[#162622]">{c.title}:</strong> {c.summary}{' '}
                              {c.pageRef && (
                                <span className="text-xs font-mono text-slate-400">
                                  ({c.pageRef})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </div>
                )}
              </div>

              {/* TAB 4: More Details (Rights, Obligations, Full Clause List with toggleable quotes) */}
              <div className={activeTab === 'details' ? 'space-y-5' : 'hidden print:block space-y-5'}>
                {(currentAnalysis.rightsAndResponsibilities.length > 0 ||
                  currentAnalysis.obligations.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {currentAnalysis.rightsAndResponsibilities.length > 0 && (
                      <section className="surface-card rounded-2xl p-6 print-avoid-break">
                        <h2 className="text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                          Rights &amp; Roles
                        </h2>
                        <div className="mt-2 divide-y divide-slate-100">
                          {currentAnalysis.rightsAndResponsibilities.map((item, i) => (
                            <div key={i} className="py-3">
                              <div className="text-xs font-semibold text-[#236B5E]">
                                {item.party}
                                {item.pageRef ? ` · ${item.pageRef}` : ''}
                              </div>
                              <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                                {item.details}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {currentAnalysis.obligations.length > 0 && (
                      <section className="surface-card rounded-2xl p-6 print-avoid-break">
                        <h2 className="text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                          What Each Side Must Do
                        </h2>
                        <div className="mt-2 divide-y divide-slate-100">
                          {currentAnalysis.obligations.map((item, i) => (
                            <div key={i} className="py-3">
                              <div className="text-xs font-semibold text-[#236B5E]">
                                {item.party}
                                {item.pageRef ? ` · ${item.pageRef}` : ''}
                              </div>
                              <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                                {item.details}
                              </p>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                )}

                {currentAnalysis.importantClauses.length > 0 && (
                  <section className="surface-card rounded-2xl p-6 print-avoid-break">
                    <h2 className="text-base font-semibold text-[#162622] pb-3 border-b border-slate-100">
                      Main Sections Explained
                    </h2>
                    <div className="mt-2 divide-y divide-slate-100">
                      {currentAnalysis.importantClauses.map((clause, i) => {
                        const open = Boolean(expandedQuotes[i]);
                        return (
                          <div key={i} className="py-3.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#162622]">
                                {clause.title}
                              </h3>
                              <span className="text-xs font-mono text-slate-400 shrink-0">
                                {clause.pageRef}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                              {clause.summary}
                            </p>
                            {clause.excerpt && (
                              <div className="mt-2 no-print">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedQuotes((prev) => ({ ...prev, [i]: !open }))
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#236B5E] hover:text-[#14332C] cursor-pointer"
                                >
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform ${
                                      open ? 'rotate-180' : ''
                                    }`}
                                  />
                                  {open ? 'Hide original line' : 'Show original line'}
                                </button>
                                {open && (
                                  <p className="mt-2 p-3 rounded-lg bg-[#F4EDE2] text-xs text-slate-600 leading-relaxed">
                                    “{clause.excerpt}”
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>

              {/* Subtle Single-Line Disclaimer */}
              <p className="text-xs text-slate-500 leading-relaxed px-1 pt-1 print-avoid-break">
                {currentAnalysis.disclaimerNote || LEGAL_DISCLAIMER}
              </p>
            </>
          )}
        </>
      )}

      {/* Original Document & Search Modal */}
      {viewerOpen && detail && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#162622] truncate">
                  {detail.originalName}
                </h2>
                <p className="text-xs text-slate-500">
                  {detail.detectedLanguage} · {detail.pageCount} pages
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewerOpen(false)}
                aria-label="Close document preview"
                className="p-2 text-slate-500 hover:text-[#162622] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-slate-100 bg-[#F5EFE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setViewerTab('text')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                    viewerTab === 'text' ? 'bg-white text-[#162622] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  Extracted Text
                </button>
                {detail.mimeType === 'application/pdf' && (
                  <button
                    type="button"
                    onClick={handleLoadPdfPreview}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                      viewerTab === 'pdf' ? 'bg-white text-[#162622] shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Original PDF
                  </button>
                )}
              </div>

              {viewerTab === 'text' && (
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search text..."
                    className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-[#236B5E]"
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {viewerTab === 'text' ? (
                filteredPages.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-10">
                    No matching text found for “{searchQuery}”.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredPages.map((page) => (
                      <div
                        key={page.pageNumber}
                        className="border border-slate-200/80 rounded-xl p-5 bg-[#F8F2E8]"
                      >
                        <div className="text-xs font-mono font-medium text-[#236B5E] mb-2">
                          Page {page.pageNumber}
                        </div>
                        <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                          {page.text}
                        </pre>
                      </div>
                    ))}
                  </div>
                )
              ) : pdfLoading ? (
                <div className="py-16 text-center">
                  <Loader2 className="w-6 h-6 text-[#236B5E] animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-600">Loading PDF preview...</p>
                </div>
              ) : pdfBlobUrl ? (
                <iframe
                  title={detail.originalName}
                  src={pdfBlobUrl}
                  className="w-full h-[65vh] border border-slate-200 rounded-xl"
                />
              ) : (
                <p className="text-sm text-slate-500 text-center py-10">
                  Original PDF preview unavailable.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
