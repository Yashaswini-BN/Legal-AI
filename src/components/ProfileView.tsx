import { useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut } from 'lucide-react';
import { api } from '../api';
import { formatDate, type SupportedLangCode, type User } from '../types';

interface ProfileViewProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}

export function ProfileView({ user, onUserUpdated, onLogout }: ProfileViewProps) {
  const [name, setName] = useState(user.name);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLangCode | 'auto'>(
    user.preferredLanguage
  );
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    if (name.trim().length < 2) {
      setProfileErr('Full name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({
        name: name.trim(),
        preferredLanguage,
      });
      onUserUpdated(res.user);
      setProfileMsg('Profile details saved.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);
    if (newPassword.length < 8) {
      setPwdErr('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdErr('New passwords do not match.');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await api.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setPwdMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwdErr(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#162622]">
          Profile
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Manage your account details, default language preference, and password.
        </p>
      </div>

      {/* Edit Profile */}
      <section className="surface-card rounded-2xl p-6 lg:p-8">
        <h2 className="text-base font-semibold text-[#162622] pb-4 border-b border-slate-100">
          Account Information
        </h2>

        <form onSubmit={handleProfileSave} className="mt-5 space-y-5">
          {profileErr && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {profileErr}
            </div>
          )}
          {profileMsg && (
            <div role="status" className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#236B5E]" />
              {profileMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#F5EFE4] border border-slate-200 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                id="prof-email"
                type="email"
                value={user.email}
                disabled
                className="w-full px-4 py-2.5 text-sm bg-slate-100/70 border border-slate-200 rounded-xl text-slate-500"
              />
            </div>
          </div>

          <div className="max-w-sm">
            <label htmlFor="prof-lang" className="block text-sm font-medium text-slate-700 mb-1.5">
              Default language setting
            </label>
            <select
              id="prof-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value as SupportedLangCode | 'auto')}
              className="w-full px-4 py-2.5 text-sm bg-[#F5EFE4] border border-slate-200 rounded-xl focus:bg-white focus:border-[#236B5E] outline-none"
            >
              <option value="auto">Automatic (Match uploaded document)</option>
              <option value="en">English</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
              <option value="hi">Hindi (हिन्दी)</option>
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              Uploaded documents always analyse in their detected original language by default.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500 tabular-nums">
              Member since {formatDate(user.createdAt)}
            </span>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#162622] rounded-xl hover:bg-[#214D43] shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="surface-card rounded-2xl p-6 lg:p-8">
        <h2 className="text-base font-semibold text-[#162622] pb-4 border-b border-slate-100">
          Change Password
        </h2>

        <form onSubmit={handlePasswordSave} className="mt-5 space-y-5">
          {pwdErr && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {pwdErr}
            </div>
          )}
          {pwdMsg && (
            <div role="status" className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#236B5E]" />
              {pwdMsg}
            </div>
          )}

          <div>
            <label htmlFor="pwd-current" className="block text-sm font-medium text-slate-700 mb-1.5">
              Current password
            </label>
            <input
              id="pwd-current"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full max-w-md px-4 py-2.5 text-sm bg-[#F5EFE4] border border-slate-200 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="pwd-new" className="block text-sm font-medium text-slate-700 mb-1.5">
                New password
              </label>
              <input
                id="pwd-new"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#F5EFE4] border border-slate-200 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                placeholder="Minimum 8 characters"
                required
              />
            </div>
            <div>
              <label htmlFor="pwd-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
                Confirm new password
              </label>
              <input
                id="pwd-confirm"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#F5EFE4] border border-slate-200 rounded-xl focus:bg-white focus:border-[#236B5E] focus:ring-2 focus:ring-[#236B5E]/15 outline-none transition-all"
                required
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={savingPwd}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#236B5E] rounded-xl hover:bg-[#1A5248] shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Sign out */}
      <section className="surface-card rounded-2xl p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[#162622]">Session</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Sign out of your account on this browser tab.
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-red-700 border border-red-200 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </section>
    </div>
  );
}
