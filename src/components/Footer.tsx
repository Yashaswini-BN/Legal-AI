import { LEGAL_DISCLAIMER, type AppRoute } from '../types';
import { BrandMark } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="no-print theme-footer border-t">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div
          className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="md:col-span-5 space-y-2.5">
            <BrandMark />
            <p className="text-sm font-medium" style={{ color: 'var(--accent-glow)' }}>
              AI-Driven Legal Documents Analysis System
            </p>
            <p className="text-sm max-w-md leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Clear, document-grounded explanations across English, Kannada (ಕನ್ನಡ), and Hindi
              (हिन्दी).
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide mb-3" style={{ color: 'var(--text-primary)' }}>
              Platform
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {[
                { label: 'Home', route: 'home' as AppRoute },
                { label: 'Features', route: 'features' as AppRoute },
                { label: 'How It Works', route: 'how-it-works' as AppRoute },
                { label: 'Upload Document', route: 'upload' as AppRoute },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:opacity-100 opacity-85 transition-opacity cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wide mb-3" style={{ color: 'var(--text-primary)' }}>
              Information
            </h3>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {[
                { label: 'About', route: 'about' as AppRoute },
                { label: 'Contact', route: 'contact' as AppRoute },
                { label: 'Log In', route: 'login' as AppRoute },
                { label: 'Register', route: 'register' as AppRoute },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="hover:opacity-100 opacity-85 transition-opacity cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide mb-3" style={{ color: 'var(--text-primary)' }}>
              Contact
            </h3>
            <p className="text-sm leading-relaxed space-y-1" style={{ color: 'var(--text-secondary)' }}>
              <span className="block">support@legalai.example</span>
              <span className="block">Bengaluru, Karnataka, India</span>
              <span className="block pt-1 font-medium" style={{ color: 'var(--accent-glow)' }}>
                English · ಕನ್ನಡ · हिन्दी
              </span>
            </p>
          </div>
        </div>

        <div className="pt-6 space-y-2">
          <p className="text-xs leading-relaxed max-w-5xl" style={{ color: 'var(--text-muted)' }}>
            <strong className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Disclaimer:
            </strong>{' '}
            {LEGAL_DISCLAIMER}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Legal AI — AI-Driven Legal Documents Analysis System.
          </p>
        </div>
      </div>
    </footer>
  );
}
