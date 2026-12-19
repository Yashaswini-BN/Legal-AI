import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Globe,
  MessageSquare,
  Mic,
  Printer,
  Upload,
} from 'lucide-react';
import type { AppRoute } from '../types';
import { SafeImage } from './SafeImage';

const CAPABILITIES = [
  {
    index: '01',
    icon: FileSearch,
    title: 'Plain-Language Summary',
    desc: 'Turns dense contracts into short, everyday bullet points anyone can understand quickly.',
  },
  {
    index: '02',
    icon: Globe,
    title: 'Original Language Kept',
    desc: 'Auto-detects English, Kannada, or Hindi and responds in that language unless you switch.',
  },
  {
    index: '03',
    icon: Mic,
    title: 'Voice & Text Chatbot',
    desc: 'Type or speak questions in all three languages and hear simple page-cited answers aloud.',
  },
  {
    index: '04',
    icon: Upload,
    title: 'PDF, DOCX & Scanned OCR',
    desc: 'Reads digital PDFs, Word files, and scanned image documents up to 15 MB with search.',
  },
  {
    index: '05',
    icon: AlertTriangle,
    title: 'Things to Check',
    desc: 'Flags strict penalties, one-sided rules, or missing fields as calm educational review tips.',
  },
  {
    index: '06',
    icon: Printer,
    title: 'Private Library & Reports',
    desc: 'Keeps uploaded documents under your account and saves crisp print-ready PDF summaries.',
  },
];

const WORKFLOW_ACTIONS = [
  { icon: Upload, label: 'Upload PDF / DOCX', note: 'Digital or scanned file' },
  { icon: Globe, label: 'Detect Language', note: 'English · ಕನ್ನಡ · हिन्दी' },
  { icon: FileSearch, label: 'Simplify Clauses', note: 'Plain short takeaways' },
  { icon: MessageSquare, label: 'Ask by Voice or Text', note: 'Page-cited answers' },
];

const STEPS = [
  {
    step: '01',
    title: 'Upload Your File',
    desc: 'Drop a PDF, DOCX, or scanned legal agreement (up to 15 MB) into your private workspace.',
  },
  {
    step: '02',
    title: 'Auto-Detect Language',
    desc: 'Text is extracted page by page with OCR if scanned, and English, Kannada, or Hindi is detected automatically.',
  },
  {
    step: '03',
    title: 'Read Simple Points',
    desc: 'Explore four clean tabs: Simple Summary, Watch Out, Money & Dates, and More Details.',
  },
  {
    step: '04',
    title: 'Ask or Listen',
    desc: 'Chat by typing or tapping the mic to ask follow-ups and hear simple spoken explanations.',
  },
];

const FAQS = [
  {
    q: 'Which languages are supported?',
    a: 'English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी). Your document’s original language is detected automatically and preserved unless you request a translation.',
  },
  {
    q: 'What file types can I upload?',
    a: 'PDF (.pdf), Word (.docx), and scanned image-based PDFs up to 15 MB.',
  },
  {
    q: 'Does voice chat work in Kannada and Hindi too?',
    a: 'Yes. Tap the microphone icon in the AI Chatbot to speak in English, Kannada, or Hindi and hear spoken replies back.',
  },
  {
    q: 'Does it replace a lawyer?',
    a: 'No. Legal AI explains documents for educational clarity. Always confirm important decisions with a qualified legal professional.',
  },
];

export function FeaturesPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_ACTIONS.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main style={{ backgroundColor: 'var(--bg-app)' }}>
      <section className="theme-hero border-b">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--accent-glow)' }}>
              Features
            </p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight leading-[1.15]" style={{ color: 'var(--text-primary)' }}>
              Simple tools to understand any agreement
            </h1>
            <p className="text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Built for everyday readers checking rental leases, job offers, loan agreements, and
              contracts in three languages.
            </p>
          </div>

          {/* Interactive Live Action Pipeline layered over softly veiled scene */}
          <div className="lg:col-span-7">
            <div
              className="relative rounded-2xl overflow-hidden border p-5 sm:p-6 shadow-xl"
              style={{ borderColor: 'var(--border-accent)', backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="absolute inset-0 opacity-20 pointer-events-none">
                <SafeImage
                  src="/src/assets/images/capability_showcase_1797657584647.jpg"
                  alt=""
                  className="w-full h-full object-cover"
                  fallbackTitle=""
                />
              </div>

              <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WORKFLOW_ACTIONS.map((item, idx) => {
                  const Icon = item.icon;
                  const active = activeStep === idx;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className="text-left rounded-xl p-4 border backdrop-blur-md transition-all cursor-pointer flex items-center gap-3.5"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--bg-elevated)',
                              borderColor: 'var(--accent)',
                              transform: 'translateY(-2px)',
                            }
                          : {
                              backgroundColor: 'var(--bg-input)',
                              borderColor: 'var(--border-subtle)',
                              opacity: 0.72,
                            }
                      }
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
                            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--secondary)' }
                        }
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                            {item.label}
                          </span>
                          {active && (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--secondary)' }} />
                          )}
                        </div>
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {item.note}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <article
                key={cap.index}
                className="surface-card surface-card-hover rounded-2xl p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center border"
                    style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border-accent)' }}
                  >
                    <Icon className="w-4 h-4" style={{ color: 'var(--accent-glow)' }} strokeWidth={1.75} />
                  </div>
                  <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {cap.index}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {cap.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {cap.desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="theme-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl cursor-pointer"
          >
            Analyse a Document
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
}

export function HowItWorksPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main style={{ backgroundColor: 'var(--bg-app)' }}>
      <section className="theme-hero border-b">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-16">
          <p className="text-xs font-semibold tracking-wider uppercase mb-3" style={{ color: 'var(--accent-glow)' }}>
            How It Works
          </p>
          <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight max-w-2xl" style={{ color: 'var(--text-primary)' }}>
            Four simple steps from legal file to plain language
          </h1>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border p-6 space-y-2.5 backdrop-blur-sm"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="font-mono text-xs tracking-wider" style={{ color: 'var(--accent-glow)' }}>
                  Step {item.step}
                </div>
                <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 lg:px-8 py-14 lg:py-16">
        <h2 className="font-display text-2xl font-semibold text-center mb-8" style={{ color: 'var(--text-primary)' }}>
          Common Questions
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="surface-card rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    style={{ color: isOpen ? 'var(--secondary)' : 'var(--accent-glow)' }}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="theme-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl cursor-pointer"
          >
            Try With a Sample or Upload
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
