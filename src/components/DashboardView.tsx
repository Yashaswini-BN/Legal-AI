import { useEffect, useState } from 'react';
import { ArrowRight, FileText, MessageSquare, Upload } from 'lucide-react';
import { api } from '../api';
import {
  formatBytes,
  formatDate,
  formatDateTime,
  type AppRoute,
  type DashboardStats,
  type User,
} from '../types';

interface DashboardViewProps {
  user: User;
  onNavigate: (route: AppRoute, docId?: string) => void;
}

export function DashboardView({ user, onNavigate }: DashboardViewProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDashboard()
      .then((data) => {
        if (active) {
          setStats(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load dashboard data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-9 w-64 bg-slate-200/70 rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 surface-card rounded-2xl" />
          ))}
        </div>
        <div className="h-72 surface-card rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-800">
        {error}
      </div>
    );
  }

  const totalLangCount = stats
    ? (stats.languagesDetected.English > 0 ? 1 : 0) +
      (stats.languagesDetected.Kannada > 0 ? 1 : 0) +
      (stats.languagesDetected.Hindi > 0 ? 1 : 0)
    : 0;

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#162622]">
            Welcome, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Upload, analyse, and query legal documents in English, Kannada, or Hindi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#236B5E] rounded-xl hover:bg-[#1A5248] shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Quick Upload
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#162622] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-[#236B5E]" />
            AI Chatbot
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="surface-card rounded-2xl p-6">
          <div className="text-xs font-medium text-slate-500">Total Uploaded</div>
          <div className="mt-2.5 font-display text-4xl font-semibold text-[#162622] tabular-nums">
            {stats?.totalUploaded ?? 0}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">PDF &amp; DOCX files</div>
        </div>
        <div className="surface-card rounded-2xl p-6">
          <div className="text-xs font-medium text-slate-500">Total Analysed</div>
          <div className="mt-2.5 font-display text-4xl font-semibold text-[#236B5E] tabular-nums">
            {stats?.totalAnalysed ?? 0}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">Completed reports</div>
        </div>
        <div className="surface-card rounded-2xl p-6">
          <div className="text-xs font-medium text-slate-500">Languages Active</div>
          <div className="mt-2.5 font-display text-4xl font-semibold text-[#162622] tabular-nums">
            {totalLangCount} <span className="text-xl text-slate-400 font-sans">/ 3</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">English · ಕನ್ನಡ · हिन्दी</div>
        </div>
        <div className="surface-card rounded-2xl p-6">
          <div className="text-xs font-medium text-slate-500">Detected Breakdown</div>
          <div className="mt-3 space-y-1.5 text-xs text-slate-700 tabular-nums">
            <div className="flex justify-between">
              <span>English</span>
              <span className="font-semibold text-[#162622]">
                {stats?.languagesDetected.English ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Kannada (ಕನ್ನಡ)</span>
              <span className="font-semibold text-[#162622]">
                {stats?.languagesDetected.Kannada ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Hindi (हिन्दी)</span>
              <span className="font-semibold text-[#162622]">
                {stats?.languagesDetected.Hindi ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#162622]">Recent Documents</h2>
            {stats && stats.recentDocuments.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-[#236B5E] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                View all
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {!stats || stats.recentDocuments.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-slate-400" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-semibold text-[#162622]">No documents uploaded yet</h3>
              <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                Upload your first English, Kannada, or Hindi PDF or DOCX agreement to begin analysis.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#162622] rounded-xl hover:bg-[#214D43] shadow-sm transition-colors cursor-pointer"
              >
                Upload First Document
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="px-6 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5EFE4] transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('analysis', doc.id)}
                      className="text-sm font-semibold text-[#162622] hover:text-[#236B5E] truncate block text-left cursor-pointer"
                    >
                      {doc.originalName}
                    </button>
                    <div className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                      <span>{doc.detectedLanguage}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatBytes(doc.fileSize)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(doc.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          doc.status === 'analysed'
                            ? 'text-[#236B5E] font-medium'
                            : doc.status === 'error'
                            ? 'text-red-700 font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {doc.status === 'analysed'
                          ? 'Analysed'
                          : doc.status === 'processing'
                          ? 'Processing'
                          : doc.status === 'error'
                          ? 'Needs retry'
                          : 'Ready to analyse'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('analysis', doc.id)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#162622] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {doc.status === 'analysed' ? 'View Analysis' : 'Analyse'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('chat', doc.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#236B5E] hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Ask AI
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 surface-card rounded-2xl overflow-hidden">
          <div className="px-6 py-4.5 border-b border-slate-100">
            <h2 className="text-base font-semibold text-[#162622]">Recent Activity</h2>
          </div>

          {!stats || stats.recentActivity.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              Activity will appear here once you upload or analyse documents.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentActivity.map((act) => (
                <div key={act.id} className="px-6 py-3.5">
                  <div className="text-sm text-[#162622] font-medium truncate">
                    {act.documentName}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    <span>{act.action}</span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span className="tabular-nums">{formatDateTime(act.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
