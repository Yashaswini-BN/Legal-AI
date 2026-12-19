import { useMemo, useState } from 'react';
import { Download, FileSearch, FileText, Search, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatBytes, formatDate, type LegalDocumentSummary } from '../types';

interface HistoryViewProps {
  documents: LegalDocumentSummary[];
  onViewAnalysis: (docId: string) => void;
  onGoUpload: () => void;
  onDeleted: (docId: string) => void;
}

export function HistoryView({
  documents,
  onViewAnalysis,
  onGoUpload,
  onDeleted,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | 'English' | 'Kannada' | 'Hindi'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (langFilter !== 'all' && doc.detectedLanguage !== langFilter) return false;
      if (q && !doc.originalName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [documents, query, langFilter]);

  const handleDelete = async (id: string) => {
    setError(null);
    setDeletingId(id);
    try {
      await api.deleteDocument(id);
      setConfirmDeleteId(null);
      onDeleted(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#162622]">
            Document History
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access, review, export, or remove previously uploaded legal documents.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoUpload}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#162622] rounded-xl hover:bg-[#214D43] shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Upload New Document
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by document name..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-[#236B5E] shadow-sm"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/60 rounded-xl w-fit">
          {(['all', 'English', 'Kannada', 'Hindi'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLangFilter(lang)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                langFilter === lang ? 'bg-white text-[#162622] shadow-sm' : 'text-slate-600'
              }`}
            >
              {lang === 'all' ? 'All Languages' : lang}
            </button>
          ))}
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="surface-card rounded-2xl p-16 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <FileText className="w-6 h-6 text-slate-400" strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-semibold text-[#162622]">No documents in your history</h2>
          <p className="mt-1 text-sm text-slate-500">
            Uploaded files and their completed analyses will be saved here securely.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center text-sm text-slate-500">
          No documents match your current search or language filter.
        </div>
      ) : (
        <div className="surface-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F5EFE4] text-xs font-semibold text-slate-500">
                <th className="px-6 py-4">Document Name</th>
                <th className="px-4 py-4">Upload Date</th>
                <th className="px-4 py-4">Language</th>
                <th className="px-4 py-4">Size</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-[#F5EFE4] transition-colors">
                  <td className="px-6 py-4 font-medium text-[#162622] max-w-xs truncate">
                    {doc.originalName}
                  </td>
                  <td className="px-4 py-4 text-slate-600 tabular-nums whitespace-nowrap">
                    {formatDate(doc.createdAt)}
                  </td>
                  <td className="px-4 py-4 text-slate-700 whitespace-nowrap">
                    {doc.detectedLanguage}
                  </td>
                  <td className="px-4 py-4 text-slate-600 tabular-nums whitespace-nowrap">
                    {formatBytes(doc.fileSize)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        doc.status === 'analysed'
                          ? 'text-[#236B5E]'
                          : doc.status === 'error'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {doc.status === 'analysed'
                        ? 'Analysed'
                        : doc.status === 'error'
                        ? 'Error'
                        : 'Uploaded'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    {confirmDeleteId === doc.id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingId === doc.id}
                          onClick={() => void handleDelete(doc.id)}
                          className="px-3 py-1 text-xs font-semibold text-white bg-red-700 rounded-lg cursor-pointer disabled:opacity-60"
                        >
                          {deletingId === doc.id ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onViewAnalysis(doc.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#162622] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <FileSearch className="w-3.5 h-3.5" />
                          View
                        </button>
                        {doc.status === 'analysed' && (
                          <button
                            type="button"
                            onClick={() => onViewAnalysis(doc.id)}
                            title="Open analysis to print/save PDF report"
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#236B5E] border border-teal-200/80 rounded-lg hover:bg-teal-50 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Report
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(doc.id)}
                          aria-label={`Delete ${doc.originalName}`}
                          className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
