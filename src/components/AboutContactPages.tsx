import { useState, type FormEvent } from 'react';
import { CheckCircle2, Globe, Mail, MapPin } from 'lucide-react';
import { api } from '../api';
import { LEGAL_DISCLAIMER, type AppRoute } from '../types';
import { SafeImage } from './SafeImage';

export function AboutPage({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  return (
    <main className="bg-[#F4EDE2]">
      <section className="bg-gradient-to-br from-[#14332C] via-[#193F36] to-[#1F483E] text-[#FCF8F1] border-b border-[#C46A3C]/25">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#E9A47F] tracking-wider uppercase">
              About the Project
            </p>
            <h1 className="font-display text-3xl lg:text-5xl font-semibold tracking-tight text-[#FCF8F1] leading-[1.12]">
              AI-Driven Legal Documents Analysis System
            </h1>
            <p className="text-[15.5px] text-slate-300 leading-[1.75]">
              Designed to help ordinary individuals understand agreements without struggling through
              dense legal vocabulary or mandatory English translation.
            </p>
            <p className="text-[15px] text-slate-300/90 leading-[1.75]">
              Whether reviewing a residential rental agreement in Kannada, an employment offer in
              English, or a service contract in Hindi, Legal AI preserves your original document
              language by default and translates on demand.
            </p>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-6 py-3 text-sm font-semibold text-[#FFFDF9] bg-[#B85729] rounded-xl hover:bg-[#9F4920] shadow-md transition-colors cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_28px_64px_-22px_rgba(0,0,0,0.65)] border border-[#C46A3C]/35 bg-[#14332C]">
              <SafeImage
                src="/src/assets/images/chambers_dark_editorial_1797657584062.jpg"
                alt="Prestigious midnight-navy law library illuminated by antique brass sconces"
                className="w-full h-full object-cover"
                fallbackTitle="AI-Driven Legal Documents Analysis System"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: '01. Project Purpose',
              body: 'Bridge the comprehension gap between dense legal drafting and everyday readers unfamiliar with legal terminology or English.',
            },
            {
              title: '02. Key Objectives',
              body: 'Extract text from digital and scanned files, detect document language automatically, surface obligations and deadlines, and enable grounded Q&A.',
            },
            {
              title: '03. Supported Languages',
              body: 'Full bidirectional understanding across English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी), preserving the original language until translation is requested.',
            },
          ].map((card) => (
            <div key={card.title} className="surface-card surface-card-hover rounded-2xl p-8">
              <h2 className="text-lg font-semibold text-[#162622]">{card.title}</h2>
              <p className="mt-3 text-sm text-slate-700 leading-[1.7]">{card.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-[#14332C] border border-[#C46A3C]/30 rounded-2xl p-7 lg:p-8 text-[#FCF8F1]">
          <h2 className="text-xs font-semibold text-[#E9A47F] mb-2">Educational Disclaimer</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{LEGAL_DISCLAIMER}</p>
        </div>
      </section>
    </main>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please provide a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Message must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(res.message);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-[var(--bg-app)] min-h-[calc(100vh-11rem)]">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold text-[#236B5E] tracking-wider uppercase">Contact</p>
            <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#162622]">
              We are here to help
            </h1>
            <p className="text-[15px] text-slate-700 leading-[1.7]">
              Questions about document formats, multilingual accuracy, or platform feedback? Send us
              a note and we will review it promptly.
            </p>

            <div className="pt-4 space-y-5 text-sm text-slate-700">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#14332C] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#E9A47F]" />
                </div>
                <div>
                  <div className="font-semibold text-[#162622]">Email</div>
                  <div className="text-slate-600 mt-0.5">support@legalai.example</div>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#14332C] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#E9A47F]" />
                </div>
                <div>
                  <div className="font-semibold text-[#162622]">Location</div>
                  <div className="text-slate-600 mt-0.5">Bengaluru, Karnataka, India</div>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#14332C] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4 text-[#E9A47F]" />
                </div>
                <div>
                  <div className="font-semibold text-[#162622]">Languages Supported</div>
                  <div className="text-slate-600 mt-0.5">English · ಕನ್ನಡ (Kannada) · हिन्दी (Hindi)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 surface-card rounded-2xl p-8 lg:p-10">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  {error}
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#236B5E] shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                  placeholder="How can we help?"
                  required
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-[#F4EDE2]/60 border border-slate-300/80 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none resize-y transition-all"
                  placeholder="Share your question or feedback..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-semibold text-[#FCF8F1] bg-[#14332C] rounded-xl hover:bg-[#214D43] shadow-sm disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Submit Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
