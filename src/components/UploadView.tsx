import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api';
import {
  formatBytes,
  LANG_LABELS,
  type LegalDocumentSummary,
  type SampleDocumentSummary,
} from '../types';

interface UploadViewProps {
  onOpenAnalysis: (docId: string) => void;
  onDocumentUploaded: (doc: LegalDocumentSummary) => void;
}

const MAX_BYTES = 15 * 1024 * 1024;
const QUICK_SLUGS = ['rental-lease-en', 'rental-lease-kn', 'rental-lease-hi'];

export function UploadView({ onOpenAnalysis, onDocumentUploaded }: UploadViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'uploading' | 'uploaded' | 'analysing'>('idle');
  const [progressLabel, setProgressLabel] = useState('');
  const [uploadedDoc, setUploadedDoc] = useState<LegalDocumentSummary | null>(null);

  // Sample library state (collapsed by default so upload stays clean & simple)
  const [samples, setSamples] = useState<SampleDocumentSummary[]>([]);
  const [showAllSamples, setShowAllSamples] = useState(false);
  const [sampleFilter, setSampleFilter] = useState<'all' | 'English' | 'Kannada' | 'Hindi'>('all');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .listSamples()
      .then((res) => {
        if (active) setSamples(res.samples);
      })
      .catch(() => {
        // non-blocking
      });
    return () => {
      active = false;
    };
  }, []);

  const quickSamples = useMemo(
    () =>
      QUICK_SLUGS.map((slug) => samples.find((s) => s.slug === slug)).filter(
        (s): s is SampleDocumentSummary => Boolean(s)
      ),
    [samples]
  );

  const filteredSamples = useMemo(() => {
    if (sampleFilter === 'all') return samples;
    return samples.filter((s) => s.languageName === sampleFilter);
  }, [samples, sampleFilter]);

  const validateAndSelect = (file: File | undefined) => {
    setError(null);
    setUploadedDoc(null);
    setStage('idle');
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      setError('Please select a PDF (.pdf) or Word (.docx) file.');
      return;
    }
    if (file.size === 0) {
      setError('The selected file is empty.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('File exceeds the 15 MB limit.');
      return;
    }
    setSelectedFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    validateAndSelect(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadedDoc(null);
    setStage('idle');
    setError(null);
    setProgressLabel('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleLoadSample = async (sample: SampleDocumentSummary) => {
    setError(null);
    setBusyKey(`${sample.slug}:load`);
    try {
      const blob = await api.fetchSamplePdfBlob(sample.slug);
      const file = new File([blob], sample.pdfFileName, { type: 'application/pdf' });
      validateAndSelect(file);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load sample PDF.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleDownloadSample = async (sample: SampleDocumentSummary, format: 'pdf' | 'docx') => {
    setError(null);
    setBusyKey(`${sample.slug}:${format}`);
    try {
      const blob =
        format === 'pdf'
          ? await api.fetchSamplePdfBlob(sample.slug)
          : await api.fetchSampleBlob(sample.slug);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'pdf' ? sample.pdfFileName : sample.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not download sample file.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleUploadOnly = async () => {
    if (!selectedFile) return;
    setError(null);
    setStage('uploading');
    setProgressLabel('Extracting text and detecting language...');
    try {
      const res = await api.uploadDocument(selectedFile);
      setUploadedDoc(res.document);
      onDocumentUploaded(res.document);
      setStage('uploaded');
      setProgressLabel('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document.');
      setStage('idle');
      setProgressLabel('');
    }
  };

  const handleUploadAndAnalyse = async () => {
    setError(null);
    try {
      let doc = uploadedDoc;
      if (!doc) {
        if (!selectedFile) return;
        setStage('uploading');
        setProgressLabel('Step 1 of 2: Extracting text and detecting language...');
        const upRes = await api.uploadDocument(selectedFile);
        doc = upRes.document;
        setUploadedDoc(doc);
        onDocumentUploaded(doc);
      }

      setStage('analysing');
      setProgressLabel(`Step 2 of 2: Writing a simple summary in ${doc.detectedLanguage}...`);
      await api.analyseDocument(doc.id);
      onOpenAnalysis(doc.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis could not be completed.');
      setStage(uploadedDoc ? 'uploaded' : 'idle');
      setProgressLabel('');
    }
  };

  const isBusy = stage === 'uploading' || stage === 'analysing';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#162622]">
          Upload Document
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add a PDF, DOCX, or scanned PDF. English, Kannada, and Hindi are detected automatically.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Simple, spacious Upload Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={isBusy ? undefined : handleDrop}
        className={`surface-card rounded-2xl px-8 py-12 text-center border-2 border-dashed transition-all ${
          dragging
            ? 'border-[#236B5E] bg-teal-50/40'
            : 'border-slate-300/90 hover:border-[#C46A3C]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => validateAndSelect(e.target.files?.[0])}
          disabled={isBusy}
        />

        <div className="w-12 h-12 rounded-xl bg-[#14332C] flex items-center justify-center mx-auto mb-4">
          <Upload className="w-5 h-5 text-[#E9A47F]" strokeWidth={1.75} />
        </div>
        <h2 className="text-base font-semibold text-[#162622]">Drop your file here</h2>
        <p className="mt-1 text-xs text-slate-500">PDF, DOCX, or scanned PDF · Max 15 MB</p>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => inputRef.current?.click()}
          className="mt-5 px-5 py-2.5 text-sm font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] disabled:opacity-50 transition-colors cursor-pointer"
        >
          Choose File
        </button>
      </div>

      {/* Selected File Card */}
      {selectedFile && (
        <div className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F4EDE2] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-[#14332C]" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#162622] truncate">
                  {selectedFile.name}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {formatBytes(selectedFile.size)}
                  {uploadedDoc
                    ? ` · ${LANG_LABELS[uploadedDoc.languageCode].english} · ${uploadedDoc.pageCount}p`
                    : ''}
                </div>
              </div>
            </div>
            {!isBusy && (
              <button
                type="button"
                onClick={handleRemoveFile}
                aria-label="Remove file"
                className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {uploadedDoc && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#F4EDE2] text-xs font-medium text-[#236B5E] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Detected {LANG_LABELS[uploadedDoc.languageCode].english} (
                {LANG_LABELS[uploadedDoc.languageCode].native}) · Ready to analyse
              </span>
            </div>
          )}

          {isBusy && (
            <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200/80 space-y-2">
              <div className="flex items-center gap-2.5 text-sm text-teal-950">
                <Loader2 className="w-4 h-4 text-[#236B5E] animate-spin shrink-0" />
                <span>{progressLabel}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-teal-100 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-[#236B5E] transition-all duration-700 ${
                    stage === 'uploading' ? 'w-1/2' : 'w-5/6'
                  }`}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleUploadAndAnalyse}
              className="px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] bg-[#B85729] rounded-xl hover:bg-[#9F4920] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isBusy ? 'Processing...' : 'Analyse Document'}
            </button>
            {!uploadedDoc && (
              <button
                type="button"
                disabled={isBusy}
                onClick={handleUploadOnly}
                className="px-4 py-2.5 text-sm font-medium text-[#162622] bg-white border border-slate-300 rounded-xl hover:bg-[#F4EDE2] disabled:opacity-60 transition-colors cursor-pointer"
              >
                Detect Language Only
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Sample Bar — Keeps the upload screen uncluttered */}
      {samples.length > 0 && (
        <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 mr-1">Try a sample:</span>
              {quickSamples.map((s) => {
                const loading = busyKey === `${s.slug}:load`;
                return (
                  <button
                    key={s.slug}
                    type="button"
                    disabled={isBusy || busyKey !== null}
                    onClick={() => void handleLoadSample(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#162622] bg-[#F4EDE2] border border-slate-200 rounded-lg hover:border-[#C46A3C] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                    {LANG_LABELS[s.languageCode].english}
                    <span className="text-[#236B5E] font-normal">
                      {s.languageCode === 'en' ? 'Lease' : LANG_LABELS[s.languageCode].native}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAllSamples((prev) => !prev)}
              aria-expanded={showAllSamples}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#236B5E] hover:text-[#14332C] transition-colors cursor-pointer"
            >
              {showAllSamples ? 'Hide samples' : `All samples (${samples.length})`}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showAllSamples ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showAllSamples && (
            <div className="pt-3 border-t border-slate-200/80 space-y-3">
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#E8DFD1] rounded-lg">
                {(['all', 'English', 'Kannada', 'Hindi'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSampleFilter(lang)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      sampleFilter === lang ? 'bg-[#14332C] text-[#FCF8F1]' : 'text-slate-700'
                    }`}
                  >
                    {lang === 'all' ? 'All' : lang}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200/70 rounded-xl overflow-hidden bg-white">
                {filteredSamples.map((s) => {
                  const busy = busyKey?.startsWith(`${s.slug}:`);
                  return (
                    <div
                      key={s.slug}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm hover:bg-[#FCF8F1]/70 transition-colors"
                    >
                      <div className="min-w-0 flex items-center gap-2">
                        <span className="font-medium text-[#162622] truncate">{s.title}</span>
                        <span className="text-[11px] text-[#236B5E] font-medium shrink-0">
                          {LANG_LABELS[s.languageCode].native}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busy || isBusy}
                          onClick={() => void handleLoadSample(s)}
                          className="px-2.5 py-1 text-xs font-semibold text-[#FCF8F1] bg-[#14332C] rounded-md hover:bg-[#214D43] disabled:opacity-60 cursor-pointer"
                        >
                          Use
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDownloadSample(s, 'pdf')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#236B5E] border border-[#236B5E]/30 rounded-md hover:bg-teal-50 disabled:opacity-60 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          PDF
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDownloadSample(s, 'docx')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          .docx
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
