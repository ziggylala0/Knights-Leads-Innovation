import { ExternalLink, Eye, EyeOff, LogOut, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BROKER_STATUS_CHOICES,
  CONTACT_DETAILS,
  EXPERIENCE_CHOICES,
  TIER_CHOICES,
  type InquiryRecord,
  type UserProfile,
} from '../types/app';
import { InquirySkeletonList, SkeletonBlock } from './Skeleton';

function buildClientWhatsAppHref(client: UserProfile, contextLabel: string): string {
  const text = encodeURIComponent(
    [
      `Hello Knights Lead Innovation, here is my ${contextLabel}:`,
      `Client ID: #${client.id}`,
      `Full Name: ${client.fullName}`,
      `Email: ${client.email}`,
      `Phone / WhatsApp: ${client.phone || 'Not provided'}`,
      client.telegramHandle ? `Telegram: ${client.telegramHandle}` : '',
      `Experience Level: ${client.experienceLevel}`,
      `Preferred Tier: ${client.preferredTier}`,
      `Broker Status: ${client.brokerStatus}`,
      client.riskNotes ? `Risk Notes: ${client.riskNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `https://wa.me/${CONTACT_DETAILS.whatsappDigits}?text=${text}`;
}

function buildInquiryWhatsAppHref(client: UserProfile, inq: InquiryRecord): string {
  const text = encodeURIComponent(
    [
      'Hello Knights Lead Innovation, following up on my client inquiry:',
      `Inquiry Ref: #${inq.id}`,
      `Client Name: ${inq.fullName || client.fullName}`,
      `Email: ${client.email}`,
      `Phone / WhatsApp: ${inq.phone || client.phone}`,
      `Service Interest: ${inq.serviceInterest}`,
      `Experience: ${inq.tradingExperience}`,
      inq.message ? `Message: ${inq.message}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );
  return `https://wa.me/${CONTACT_DETAILS.whatsappDigits}?text=${text}`;
}

interface ClientPortalModalProps {
  open: boolean;
  onClose: () => void;
  authToken: string | null;
  user: UserProfile | null;
  inquiries: InquiryRecord[];
  inquiriesLoading: boolean;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onProfileUpdated: (user: UserProfile) => void;
  onInquiryDeleted: (id: number) => void;
  onLogout: () => void;
}

export function ClientPortalModal({
  open,
  onClose,
  authToken,
  user,
  inquiries,
  inquiriesLoading,
  onAuthSuccess,
  onProfileUpdated,
  onInquiryDeleted,
  onLogout,
}: ClientPortalModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [portalTab, setPortalTab] = useState<'profile' | 'inquiries' | 'security'>('profile');
  const [justRegistered, setJustRegistered] = useState(false);

  // Auth form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regExperience, setRegExperience] = useState<string>('Beginner');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [preferredTier, setPreferredTier] = useState('Student ($100)');
  const [brokerStatus, setBrokerStatus] = useState('Not Started');
  const [riskNotes, setRiskNotes] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState('');
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  // Password change fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  // Password visibility toggles
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setTelegramHandle(user.telegramHandle);
      setExperienceLevel(user.experienceLevel);
      setPreferredTier(user.preferredTier);
      setBrokerStatus(user.brokerStatus);
      setRiskNotes(user.riskNotes);
    }
  }, [user]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email, password }
          : {
              email,
              password,
              fullName: regName,
              phone: regPhone,
              experienceLevel: regExperience,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        user?: UserProfile;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }

      setPassword('');
      setJustRegistered(authMode === 'register');
      onAuthSuccess(data.token, data.user);
    } catch {
      setAuthError('Unable to reach server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setProfileStatusMsg('');
    setProfileErrorMsg('');
    setProfileSaving(true);

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          fullName,
          phone,
          telegramHandle,
          experienceLevel,
          preferredTier,
          brokerStatus,
          riskNotes,
        }),
      });

      const data = (await res.json()) as { user?: UserProfile; error?: string };
      if (!res.ok || !data.user) {
        setProfileErrorMsg(data.error || 'Failed to save profile.');
        return;
      }

      onProfileUpdated(data.user);
      setProfileStatusMsg('Profile changes saved securely.');
    } catch {
      setProfileErrorMsg('Network error while saving profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setPwMsg('');
    setPwError('');
    setPwSaving(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPwError(data.error || 'Could not update password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setPwMsg('Password updated successfully.');
    } catch {
      setPwError('Network error while updating password.');
    } finally {
      setPwSaving(false);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onInquiryDeleted(id);
      }
    } catch {
      // Ignore transient network error on delete
    }
  };

  const handleClose = () => {
    setShowAuthPassword(false);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setJustRegistered(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4 dark:bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Register Now"
    >
      <div className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-8 dark:border-white/15 dark:bg-[#0B1220]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
              Knights Lead Innovation
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#060C16] dark:text-[#F8FAFC]">
              {user ? `Welcome, ${user.fullName}` : 'Register Now'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Register Now modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:text-[#060C16] dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!user ? (
          <div className="mt-6">
            <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.08] dark:bg-[#060C16]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                  setShowAuthPassword(false);
                }}
                className={`flex-1 cursor-pointer rounded-md py-2 text-sm font-semibold transition-colors ${
                  authMode === 'register'
                    ? 'bg-[#F2CE73] text-[#060C16]'
                    : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                }`}
              >
                Register Now
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setShowAuthPassword(false);
                }}
                className={`flex-1 cursor-pointer rounded-md py-2 text-sm font-semibold transition-colors ${
                  authMode === 'login'
                    ? 'bg-[#F2CE73] text-[#060C16]'
                    : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                }`}
              >
                Sign In
              </button>
            </div>

            {authLoading ? (
              <div className="mt-5 space-y-4">
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                {authMode === 'register' && (
                  <>
                    <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                      <span>Full name</span>
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                      />
                    </label>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <span>Phone / WhatsApp</span>
                        <input
                          type="tel"
                          required
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="+2348034240221"
                          className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                        />
                      </label>
                      <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <span>Trading experience</span>
                        <select
                          value={regExperience}
                          onChange={(e) => setRegExperience(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                        >
                          {EXPERIENCE_CHOICES.map((exp) => (
                            <option
                              key={exp}
                              value={exp}
                              className="bg-white text-[#060C16] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
                            >
                              {exp}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </>
                )}

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Email address</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="trader@example.com"
                    className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                  />
                </label>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Password</span>
                  <div className="relative">
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((prev) => !prev)}
                      aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showAuthPassword}
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 transition-colors hover:text-[#060C16] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F2CE73] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showAuthPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#5CD487] px-5 py-2.5 text-[15px] font-semibold text-[#060C16] transition-colors hover:bg-[#72dd99] disabled:opacity-60"
                >
                  {authMode === 'login' ? 'Sign In to Account' : 'Register Now'}
                </button>
                {authMode === 'register' && (
                  <p className="text-center text-xs text-slate-600 dark:text-slate-400">
                    Your registration details can be sent straight to WhatsApp{' '}
                    <span className="font-mono font-semibold text-emerald-700 dark:text-[#5CD487]">
                      {CONTACT_DETAILS.whatsappLocalDisplay}
                    </span>{' '}
                    after creating your account.
                  </p>
                )}
              </form>
            )}
          </div>
        ) : (
          <div className="mt-5">
            {justRegistered && (
              <div className="mb-4 space-y-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-slate-700 dark:border-[#5CD487]/35 dark:bg-[#5CD487]/10 dark:text-slate-200">
                <p className="font-semibold text-emerald-700 dark:text-[#5CD487]">
                  Registration saved! Send your client information to WhatsApp (
                  {CONTACT_DETAILS.whatsappLocalDisplay}).
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Tap below to send your registration details directly to our WhatsApp desk so our
                  team can begin your onboarding.
                </p>
                <a
                  href={buildClientWhatsAppHref(user, 'new client registration')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#5CD487] px-4 py-2 text-xs font-semibold text-[#060C16] hover:bg-[#72dd99]"
                >
                  Send Client Info to WhatsApp ({CONTACT_DETAILS.whatsappLocalDisplay})
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
              <div className="grid w-full grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 sm:flex sm:w-auto dark:border-white/[0.08] dark:bg-[#060C16]">
                {(
                  [
                    { id: 'profile', label: 'Profile' },
                    { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
                    { id: 'security', label: 'Security' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPortalTab(tab.id)}
                    className={`cursor-pointer truncate whitespace-nowrap rounded-md px-2 py-1.5 text-center text-xs font-medium transition-colors sm:px-3 ${
                      portalTab === tab.id
                        ? 'bg-[#F2CE73] text-[#060C16]'
                        : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 self-end rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-red-400/60 hover:text-red-600 sm:self-auto dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300 dark:hover:border-red-400/40 dark:hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>

            {portalTab === 'profile' && (
              <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Full name</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Email (account ID)</span>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-[15px] text-slate-500 dark:border-white/5 dark:bg-[#060C16]/50 dark:text-slate-400"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Phone / WhatsApp</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+2348034240221"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Telegram handle</span>
                    <input
                      type="text"
                      value={telegramHandle}
                      onChange={(e) => setTelegramHandle(e.target.value)}
                      placeholder="@username"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Experience level</span>
                    <select
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                    >
                      {EXPERIENCE_CHOICES.map((exp) => (
                        <option
                          key={exp}
                          value={exp}
                          className="bg-white text-[#060C16] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
                        >
                          {exp}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Preferred tier</span>
                    <select
                      value={preferredTier}
                      onChange={(e) => setPreferredTier(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                    >
                      {TIER_CHOICES.map((tier) => (
                        <option
                          key={tier}
                          value={tier}
                          className="bg-white text-[#060C16] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
                        >
                          {tier}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    <span>Broker onboarding</span>
                    <select
                      value={brokerStatus}
                      onChange={(e) => setBrokerStatus(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                    >
                      {BROKER_STATUS_CHOICES.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-white text-[#060C16] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Trading & risk preferences</span>
                  <textarea
                    rows={3}
                    value={riskNotes}
                    onChange={(e) => setRiskNotes(e.target.value)}
                    placeholder="Preferred currency pairs, maximum drawdown comfort, or EA customization goals..."
                    className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                  />
                </label>

                {profileErrorMsg && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200">
                    {profileErrorMsg}
                  </div>
                )}
                {profileStatusMsg && (
                  <div className="space-y-2.5 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-[#5CD487]/35 dark:bg-[#5CD487]/10 dark:text-[#5CD487]">
                    <p className="font-medium">{profileStatusMsg}</p>
                    <a
                      href={buildClientWhatsAppHref(user, 'updated client profile')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#5CD487] px-3.5 py-2 text-xs font-semibold text-[#060C16] hover:bg-[#72dd99]"
                    >
                      Send Updated Info to WhatsApp ({CONTACT_DETAILS.whatsappLocalDisplay})
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#5CD487] px-5 py-2 text-[15px] font-semibold text-[#060C16] hover:bg-[#72dd99] disabled:opacity-60"
                  >
                    {profileSaving ? 'Saving...' : 'Save Profile'}
                  </button>

                  <a
                    href={buildClientWhatsAppHref(user, 'client profile')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#060C16] transition-colors hover:border-emerald-600 hover:text-emerald-700 dark:border-white/15 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:hover:border-[#5CD487]/60 dark:hover:text-[#5CD487]"
                  >
                    Send Profile to WhatsApp ({CONTACT_DETAILS.whatsappLocalDisplay})
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </form>
            )}

            {portalTab === 'inquiries' && (
              <div className="mt-5 space-y-3">
                {inquiriesLoading ? (
                  <InquirySkeletonList count={3} />
                ) : inquiries.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-center dark:border-white/[0.08] dark:bg-[#060C16]">
                    <p className="text-[15px] text-slate-600 dark:text-slate-300">
                      You have not submitted any inquiries while signed in yet.
                    </p>
                    <a
                      href="#contact"
                      onClick={handleClose}
                      className="mt-3 inline-flex rounded-lg bg-[#F2CE73] px-4 py-2 text-sm font-semibold text-[#060C16]"
                    >
                      Send Message on WhatsApp
                    </a>
                  </div>
                ) : (
                  inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 sm:gap-4 sm:p-4 dark:border-white/[0.08] dark:bg-[#060C16]"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                          <span className="font-mono text-amber-700 tabular-nums dark:text-[#F2CE73]">
                            #{inq.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                            {inq.serviceInterest}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-[#5CD487]">{inq.status}</span>
                        </div>
                        <p className="break-words text-sm text-slate-600 dark:text-slate-400">
                          {inq.tradingExperience} · {inq.phone}
                        </p>
                        {inq.message && (
                          <p className="break-words pt-1 text-sm text-slate-700 dark:text-slate-300">
                            {inq.message}
                          </p>
                        )}
                        <div className="pt-1.5">
                          <a
                            href={buildInquiryWhatsAppHref(user, inq)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-[#5CD487]"
                          >
                            Send to WhatsApp ({CONTACT_DETAILS.whatsappLocalDisplay})
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry ${inq.id}`}
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-red-400/60 hover:text-red-600 dark:border-white/10 dark:text-slate-400 dark:hover:border-red-400/40 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {portalTab === 'security' && (
              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Current password</span>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label={
                        showCurrentPassword ? 'Hide current password' : 'Show current password'
                      }
                      aria-pressed={showCurrentPassword}
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 transition-colors hover:text-[#060C16] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F2CE73] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>
                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>New password</span>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                      aria-pressed={showNewPassword}
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 transition-colors hover:text-[#060C16] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F2CE73] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>

                {pwError && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200">
                    {pwError}
                  </div>
                )}
                {pwMsg && (
                  <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700 dark:border-[#5CD487]/35 dark:bg-[#5CD487]/10 dark:text-[#5CD487]">
                    {pwMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={pwSaving}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#F2CE73] px-5 py-2 text-[15px] font-semibold text-[#060C16] hover:bg-[#f6d98d] disabled:opacity-60"
                >
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
