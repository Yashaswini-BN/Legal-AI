import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { api, setAuthToken } from '../api';
import type { AppRoute, User } from '../types';
import { SafeImage } from './SafeImage';

interface AuthProps {
  mode: 'login' | 'register' | 'forgot-password';
  onAuthSuccess: (user: User, token: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AuthPages({ mode, onAuthSuccess, onNavigate }: AuthProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetMessages = () => {
    setError(null);
    setInfo(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Full name must be at least 2 characters.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (mode === 'login') {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await api.register({
          name: name.trim(),
          email: trimmedEmail,
          password,
          confirmPassword,
        });
        setAuthToken(res.token);
        onAuthSuccess(res.user, res.token);
      } else if (mode === 'login') {
        const res = await api.login({ email: trimmedEmail, password });
        setAuthToken(res.token);
        onAuthSuccess(res.user, res.token);
      } else {
        const res = await api.forgotPassword(trimmedEmail);
        setInfo(res.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const titles = {
    login: {
      heading: 'Welcome back',
      sub: 'Sign in to access your private legal documents, analyses, and chatbot.',
      cta: 'Log In',
    },
    register: {
      heading: 'Create your account',
      sub: 'Start analysing PDF and DOCX agreements in English, Kannada, or Hindi.',
      cta: 'Create Account',
    },
    'forgot-password': {
      heading: 'Reset your password',
      sub: 'Enter the email address associated with your Legal AI account.',
      cta: 'Request Reset',
    },
  }[mode];

  return (
    <main className="min-h-[calc(100vh-11rem)] bg-gradient-to-br from-[#193F36] via-[#10253F] to-[#1F483E] flex items-center justify-center px-6 py-14 lg:py-20">
      <div className="w-full max-w-5xl rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#C46A3C]/30 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)]">
        {/* Left editorial panel */}
        <div className="hidden lg:flex lg:col-span-5 relative bg-[#0E2420] text-[#FCF8F1] flex-col justify-between p-10 overflow-hidden">
          <SafeImage
            src="/src/assets/images/chambers_dark_editorial_1797657584062.jpg"
            alt="Midnight navy architectural law library"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
            fallbackTitle="AI-Driven Legal Documents Analysis System"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E2420] via-[#0E2420]/70 to-[#0E2420]/55" />

          <div className="relative">
            <div className="text-xs font-semibold text-[#E9A47F] tracking-wider uppercase">
              AI-Driven Legal Documents Analysis System
            </div>
          </div>

          <div className="relative space-y-4">
            <h2 className="font-display text-3xl font-semibold leading-tight text-[#FCF8F1]">
              Clear answers in the language your contract is written in.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your documents, extracted text, and conversations remain strictly private to your
              account.
            </p>
            <div className="pt-4 border-t border-white/15 text-xs text-[#E9A47F] font-medium">
              English · ಕನ್ನಡ · हिन्दी · PDF &amp; DOCX OCR
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 bg-[#FFFDF9]">
          <div className="max-w-md mx-auto">
            <div className="mb-8">
              <p className="text-xs font-semibold text-[#236B5E] tracking-wider uppercase mb-2">
                Legal AI
              </p>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[#162622]">
                {titles.heading}
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{titles.sub}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  {error}
                </div>
              )}
              {info && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#236B5E] shrink-0 mt-0.5" />
                  <span>{info}</span>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>

              {mode !== 'forgot-password' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700">
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          resetMessages();
                          onNavigate('forgot-password');
                        }}
                        className="text-xs font-medium text-[#236B5E] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-4 pr-11 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                      placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#162622] cursor-pointer p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Confirm password
                  </label>
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                    placeholder="Re-enter your password"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 px-4 text-sm font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] shadow-sm disabled:opacity-60 transition-all cursor-pointer"
              >
                {submitting ? 'Please wait...' : titles.cta}
              </button>
            </form>

            <div className="mt-7 pt-5 border-t border-slate-200/80 text-center text-sm text-slate-600">
              {mode === 'login' && (
                <>
                  New to Legal AI?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      onNavigate('register');
                    }}
                    className="font-semibold text-[#236B5E] hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              )}
              {mode === 'register' && (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      onNavigate('login');
                    }}
                    className="font-semibold text-[#236B5E] hover:underline cursor-pointer"
                  >
                    Log in
                  </button>
                </>
              )}
              {mode === 'forgot-password' && (
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    onNavigate('login');
                  }}
                  className="font-semibold text-[#236B5E] hover:underline cursor-pointer"
                >
                  Back to Log In
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
