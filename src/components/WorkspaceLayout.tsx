import { useState, type ReactNode } from 'react';
import {
  FileSearch,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { LEGAL_DISCLAIMER, type AppRoute, type User } from '../types';
import { BrandMark } from './Navbar';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

interface WorkspaceLayoutProps {
  user: User;
  route: AppRoute;
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string; icon: typeof LayoutDashboard }> = [
  { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { route: 'upload', label: 'Upload Document', icon: Upload },
  { route: 'analysis', label: 'Analyse Document', icon: FileSearch },
  { route: 'chat', label: 'AI Chatbot', icon: MessageSquare },
  { route: 'history', label: 'Document History', icon: History },
  { route: 'profile', label: 'Profile', icon: UserIcon },
];

const ROUTE_TITLES: Partial<Record<AppRoute, string>> = {
  dashboard: 'Dashboard',
  upload: 'Upload Document',
  analysis: 'Document Analysis',
  chat: 'AI Chatbot',
  history: 'Document History',
  profile: 'Profile',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || 'LA').toUpperCase();
}

export function WorkspaceLayout({
  user,
  route,
  theme,
  onThemeChange,
  onNavigate,
  onLogout,
  children,
}: WorkspaceLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (target: AppRoute) => {
    setDrawerOpen(false);
    onNavigate(target);
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="no-print hidden lg:flex lg:flex-col lg:w-64 border-r shrink-0 sticky top-0 h-screen"
        style={{ backgroundColor: 'var(--bg-footer)', borderColor: 'var(--border-accent)' }}
      >
        <div
          className="h-16 px-6 flex items-center border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="cursor-pointer rounded-md"
          >
            <BrandMark />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ route: itemRoute, label, icon: Icon }) => {
            const active = route === itemRoute;
            return (
              <button
                key={itemRoute}
                type="button"
                onClick={() => handleSelect(itemRoute)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer border"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                        borderColor: 'var(--border-accent)',
                      }
                    : {
                        color: 'var(--text-secondary)',
                        borderColor: 'transparent',
                      }
                }
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  style={{ color: active ? 'var(--accent-glow)' : 'var(--text-muted)' }}
                  strokeWidth={1.75}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-3 px-2">
            <div
              className="w-8 h-8 rounded-lg border text-xs font-semibold flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-accent)',
                color: 'var(--accent-glow)',
              }}
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {user.name}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer hover:opacity-100 opacity-85"
            style={{ color: 'var(--text-secondary)' }}
          >
            <LogOut className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} strokeWidth={1.75} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative w-72 max-w-[85vw] flex flex-col h-full shadow-2xl border-r"
            style={{ backgroundColor: 'var(--bg-footer)', borderColor: 'var(--border-accent)' }}
          >
            <div
              className="h-16 px-5 flex items-center justify-between border-b"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <BrandMark />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-1.5 cursor-pointer"
                style={{ color: 'var(--text-primary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ route: itemRoute, label, icon: Icon }) => {
                const active = route === itemRoute;
                return (
                  <button
                    key={itemRoute}
                    type="button"
                    onClick={() => handleSelect(itemRoute)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer"
                    style={
                      active
                        ? { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 theme-header backdrop-blur-md border-b px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>
              <span>Legal AI</span>
              <span className="mx-2 opacity-40">/</span>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {ROUTE_TITLES[route] || 'Workspace'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onChange={onThemeChange} />
            {route !== 'upload' && (
              <button
                type="button"
                onClick={() => handleSelect('upload')}
                className="theme-btn-primary px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Upload
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-6 lg:px-8 py-8 lg:py-10 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer
          className="no-print border-t px-6 lg:px-8 py-4"
          style={{ backgroundColor: 'var(--bg-footer)', borderColor: 'var(--border-subtle)' }}
        >
          <p className="max-w-7xl mx-auto text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {LEGAL_DISCLAIMER}
          </p>
        </footer>
      </div>
    </div>
  );
}
