import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute, User } from '../types';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

interface NavbarProps {
  route: AppRoute;
  user: User | null;
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onNavigate: (route: AppRoute) => void;
}

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="6"
          fill="var(--accent-soft)"
          stroke="var(--accent-glow)"
          strokeWidth="1.5"
        />
        <path
          d="M12 6.5V17.5M8 10H16M7.2 13.5L8.6 10L10 13.5C9.6 14.1 9.1 14.4 8.6 14.4C8.1 14.4 7.6 14.1 7.2 13.5ZM14 13.5L15.4 10L16.8 13.5C16.4 14.1 15.9 14.4 15.4 14.4C14.9 14.4 14.4 14.1 14 13.5Z"
          stroke="var(--text-primary)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="font-display text-[1.22rem] font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        Legal AI
      </span>
    </span>
  );
}

const NAV_LINKS: Array<{ route: AppRoute; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'features', label: 'Features' },
  { route: 'how-it-works', label: 'How It Works' },
  { route: 'about', label: 'About' },
  { route: 'contact', label: 'Contact' },
];

export function Navbar({ route, user, theme, onThemeChange, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="no-print sticky top-0 z-40 theme-header backdrop-blur-md border-b shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="cursor-pointer rounded-lg"
        >
          <BrandMark />
        </button>

        {/* Centered translucent navigation pill bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 px-1.5 py-1 rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {NAV_LINKS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLink(item.route)}
                aria-current={active ? 'page' : undefined}
                className="px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-glow)',
                        boxShadow: 'inset 0 0 0 1px var(--border-accent)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right actions: Dark/Night Toggle + Auth */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <ThemeToggle theme={theme} onChange={onThemeChange} />
          {!user && (
            <button
              type="button"
              onClick={() => handleLink('login')}
              className="px-3 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                color: route === 'login' ? 'var(--accent-glow)' : 'var(--text-secondary)',
              }}
            >
              Log In
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLink(user ? 'dashboard' : 'register')}
            className="theme-btn-primary px-4 py-2 text-[13px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {user ? 'Dashboard' : 'Get Started'}
          </button>
        </div>

        {/* Mobile controls */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle theme={theme} onChange={onThemeChange} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-lg cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden border-t px-6 py-4 space-y-1 shadow-xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {NAV_LINKS.map((item) => {
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLink(item.route)}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg cursor-pointer"
                style={
                  active
                    ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-glow)' }
                    : { color: 'var(--text-secondary)' }
                }
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 mt-2 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            {user ? (
              <button
                type="button"
                onClick={() => handleLink('dashboard')}
                className="theme-btn-primary w-full py-2.5 text-sm font-semibold rounded-lg cursor-pointer"
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleLink('login')}
                  className="theme-btn-secondary w-full py-2.5 text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => handleLink('register')}
                  className="theme-btn-primary w-full py-2.5 text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
