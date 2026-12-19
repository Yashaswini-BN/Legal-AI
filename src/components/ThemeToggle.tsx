import { Moon, Sun } from 'lucide-react';

export type ThemeMode = 'light' | 'dark';

interface ThemeToggleProps {
  theme: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-0.5 p-0.5 rounded-xl border shrink-0"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <button
        type="button"
        onClick={() => onChange('light')}
        aria-pressed={theme === 'light'}
        title="Light Mode — Warm Sandstone"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
          theme === 'light' ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
        }`}
        style={
          theme === 'light'
            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
            : { color: 'var(--text-secondary)' }
        }
      >
        <Sun className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Light</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('dark')}
        aria-pressed={theme === 'dark'}
        title="Dark Mode — Forest Pine"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
          theme === 'dark' ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
        }`}
        style={
          theme === 'dark'
            ? { backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }
            : { color: 'var(--text-secondary)' }
        }
      >
        <Moon className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  );
}
