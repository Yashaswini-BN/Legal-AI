import { useCallback, useEffect, useState } from 'react';
import { api, setAuthToken } from './api';
import { AboutPage, ContactPage } from './components/AboutContactPages';
import { AnalysisView } from './components/AnalysisView';
import { AuthPages } from './components/AuthPages';
import { ChatView } from './components/ChatView';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { HistoryView } from './components/HistoryView';
import { FeaturesPage, HowItWorksPage } from './components/InfoPages';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { ProfileView } from './components/ProfileView';
import type { ThemeMode } from './components/ThemeToggle';
import { UploadView } from './components/UploadView';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import type { AppRoute, LegalDocumentSummary, User } from './types';

const PROTECTED_ROUTES = new Set<AppRoute>([
  'dashboard',
  'upload',
  'analysis',
  'chat',
  'history',
  'profile',
]);

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<LegalDocumentSummary[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('legal_ai_theme');
      if (saved === 'dark' || saved === 'night') return 'dark';
      return 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('legal_ai_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await api.listDocuments();
      setDocuments(res.documents);
      setSelectedDocId((prev) => {
        if (prev && res.documents.some((d) => d.id === prev)) return prev;
        return res.documents[0]?.id ?? null;
      });
    } catch {
      // handled gracefully on view level
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadDocuments();
    } else {
      setDocuments([]);
      setSelectedDocId(null);
    }
  }, [user, loadDocuments]);

  const navigate = useCallback(
    (target: AppRoute, arg?: string) => {
      // Redirect unauthenticated users requesting protected workspace pages to Login
      if (PROTECTED_ROUTES.has(target) && !user) {
        setRoute('login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if ((target === 'analysis' || target === 'chat') && arg) {
        setSelectedDocId(arg);
      }

      setRoute(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user]
  );

  const handleAuthSuccess = (authedUser: User, token: string) => {
    setAuthToken(token);
    setUser(authedUser);
    setRoute('dashboard');
    window.scrollTo({ top: 0 });
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // clear local state regardless
    }
    setAuthToken(null);
    setUser(null);
    setDocuments([]);
    setSelectedDocId(null);
    setRoute('home');
    window.scrollTo({ top: 0 });
  };

  const handleDocumentUploaded = (doc: LegalDocumentSummary) => {
    setDocuments((prev) => [doc, ...prev.filter((d) => d.id !== doc.id)]);
    setSelectedDocId(doc.id);
  };

  const handleDocumentDeleted = (docId: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== docId);
      setSelectedDocId((curr) => (curr === docId ? next[0]?.id ?? null : curr));
      return next;
    });
  };

  // Protected workspace views
  if (user && PROTECTED_ROUTES.has(route)) {
    return (
      <WorkspaceLayout
        user={user}
        route={route}
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={(r) => navigate(r)}
        onLogout={() => void handleLogout()}
      >
        {route === 'dashboard' && (
          <DashboardView user={user} onNavigate={(r, docId) => navigate(r, docId)} />
        )}
        {route === 'upload' && (
          <UploadView
            onDocumentUploaded={handleDocumentUploaded}
            onOpenAnalysis={(docId) => {
              void loadDocuments();
              setSelectedDocId(docId);
              setRoute('analysis');
              window.scrollTo({ top: 0 });
            }}
          />
        )}
        {route === 'analysis' && (
          <AnalysisView
            documents={documents}
            selectedDocId={selectedDocId}
            onSelectDoc={setSelectedDocId}
            onOpenChat={(docId) => {
              setSelectedDocId(docId);
              setRoute('chat');
            }}
            onGoUpload={() => navigate('upload')}
            onDocumentsChanged={() => void loadDocuments()}
          />
        )}
        {route === 'chat' && (
          <ChatView
            documents={documents}
            selectedDocId={selectedDocId}
            onSelectDoc={setSelectedDocId}
            onOpenAnalysis={(docId) => {
              setSelectedDocId(docId);
              setRoute('analysis');
            }}
            onGoUpload={() => navigate('upload')}
          />
        )}
        {route === 'history' && (
          <HistoryView
            documents={documents}
            onViewAnalysis={(docId) => {
              setSelectedDocId(docId);
              setRoute('analysis');
            }}
            onGoUpload={() => navigate('upload')}
            onDeleted={handleDocumentDeleted}
          />
        )}
        {route === 'profile' && (
          <ProfileView
            user={user}
            onUserUpdated={setUser}
            onLogout={() => void handleLogout()}
          />
        )}
      </WorkspaceLayout>
    );
  }

  // Public pages (Landing, About, Contact, Auth)
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <Navbar
        route={route}
        user={user}
        theme={theme}
        onThemeChange={setTheme}
        onNavigate={navigate}
      />
      <div className="flex-1">
        {route === 'home' && <LandingPage user={user} onNavigate={navigate} />}
        {route === 'features' && <FeaturesPage onNavigate={(r) => navigate(r)} />}
        {route === 'how-it-works' && <HowItWorksPage onNavigate={(r) => navigate(r)} />}
        {route === 'about' && <AboutPage onNavigate={(r) => navigate(r)} />}
        {route === 'contact' && <ContactPage />}
        {(route === 'login' || route === 'register' || route === 'forgot-password') && (
          <AuthPages
            mode={route}
            onAuthSuccess={handleAuthSuccess}
            onNavigate={(r) => navigate(r)}
          />
        )}
      </div>
      <Footer onNavigate={navigate} />
    </div>
  );
}
