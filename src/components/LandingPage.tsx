import { ArrowRight, FileSearch, Globe, ListChecks } from 'lucide-react';
import type { AppRoute, User } from '../types';
import { HeroActionVisual } from './HeroActionVisual';

interface LandingPageProps {
  user: User | null;
  onNavigate: (route: AppRoute) => void;
}

export function LandingPage({ user, onNavigate }: LandingPageProps) {
  return (
    <main>
      {/* Hero with Live Animated Document Action Stage */}
      <section className="relative overflow-hidden theme-hero border-b">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-0 w-[560px] h-[560px] rounded-full blur-3xl"
          style={{ backgroundColor: 'var(--glow-a)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[340px] rounded-full blur-3xl"
          style={{ backgroundColor: 'var(--glow-b)' }}
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--accent-glow)' }}
              >
                Legal AI
              </p>

              <h1
                className="font-display text-[clamp(2.1rem,3.8vw,3.2rem)] font-semibold tracking-tight leading-[1.1]"
                style={{ color: 'var(--text-primary)' }}
              >
                AI-Driven Legal Documents Analysis System
              </h1>

              <p
                className="text-[15.5px] leading-relaxed max-w-md"
                style={{ color: 'var(--text-secondary)' }}
              >
                Upload any legal document to scan clauses, spot risks, and hear plain answers in
                English, Kannada (ಕನ್ನಡ), or Hindi (हिन्दी).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(user ? 'upload' : 'register')}
                  className="theme-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl whitespace-nowrap cursor-pointer"
                >
                  Analyse Your Document
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(user ? 'dashboard' : 'login')}
                  className="theme-btn-secondary px-6 py-3 text-sm font-semibold rounded-xl whitespace-nowrap cursor-pointer"
                >
                  {user ? 'Open Dashboard' : 'Log In'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <HeroActionVisual />
            </div>
          </div>
        </div>
      </section>

      {/* Compact 3-Card Quick Navigation Strip */}
      <section className="py-12 lg:py-14" style={{ backgroundColor: 'var(--bg-app)' }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: FileSearch,
              title: 'Features',
              desc: 'Simple summaries, risk checks, OCR, and voice chat.',
              route: 'features' as AppRoute,
            },
            {
              icon: ListChecks,
              title: 'How It Works',
              desc: 'Four quick steps from uploading your file to plain answers.',
              route: 'how-it-works' as AppRoute,
            },
            {
              icon: Globe,
              title: 'About Legal AI',
              desc: 'Built to keep English, Kannada, and Hindi simple and clear.',
              route: 'about' as AppRoute,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => onNavigate(card.route)}
                className="surface-card surface-card-hover rounded-2xl p-6 text-left flex items-start gap-4 cursor-pointer group"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--border-accent)',
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: 'var(--accent-glow)' }} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {card.title}
                    </h2>
                    <ArrowRight
                      className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0"
                      style={{ color: 'var(--secondary)' }}
                    />
                  </div>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {card.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
