import {
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BROKER_STATUS_CHOICES,
  INQUIRY_STATUS_CHOICES,
  TIER_CHOICES,
  type AdminInquiryRecord,
  type AdminOverviewStats,
  type AdminStatusResponse,
  type NewsletterSubscriberRecord,
  type UserProfile,
} from '../types/app';
import { InquirySkeletonList, SkeletonBlock } from './Skeleton';

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
}

function toSafeWhatsAppDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function AdminPortalModal({ open, onClose }: AdminPortalModalProps) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Setup / Login state
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [showConfirmPasscode, setShowConfirmPasscode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Overview data
  const [activeTab, setActiveTab] = useState<'inquiries' | 'clients' | 'newsletter'>('inquiries');
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');
  const [stats, setStats] = useState<AdminOverviewStats>({
    totalUsers: 0,
    totalInquiries: 0,
    pendingInquiries: 0,
    totalSubscribers: 0,
  });
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRecord[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [savingId, setSavingId] = useState<string | null>(null);

  const fetchAdminStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as AdminStatusResponse;
        setStatusInfo(data);
      }
    } catch {
      setAuthError('Unable to check backend status. Please try again.');
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const fetchOverview = useCallback(async (token: string) => {
    setDataLoading(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }
      const data = (await res.json()) as {
        stats?: AdminOverviewStats;
        inquiries?: AdminInquiryRecord[];
        users?: UserProfile[];
        newsletterSubscribers?: NewsletterSubscriberRecord[];
        error?: string;
      };
      if (!res.ok) {
        setDataError(data.error || 'Could not load backend records.');
        return;
      }
      if (data.stats) setStats(data.stats);
      setInquiries(data.inquiries ?? []);
      setClients(data.users ?? []);
      setSubscribers(data.newsletterSubscribers ?? []);
    } catch {
      setDataError('Network error while loading backend data.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (!adminToken) {
      void fetchAdminStatus();
    } else {
      void fetchOverview(adminToken);
    }
  }, [open, adminToken, fetchAdminStatus, fetchOverview]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (statusFilter !== 'All' && inq.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inq.fullName.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        inq.serviceInterest.toLowerCase().includes(q) ||
        inq.message.toLowerCase().includes(q) ||
        (inq.accountEmail && inq.accountEmail.toLowerCase().includes(q))
      );
    });
  }, [inquiries, searchQuery, statusFilter]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.telegramHandle.toLowerCase().includes(q) ||
        c.preferredTier.toLowerCase().includes(q)
    );
  }, [clients, searchQuery]);

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter(
      (s) => s.email.toLowerCase().includes(q) || s.source.toLowerCase().includes(q)
    );
  }, [subscribers, searchQuery]);

  if (!open) return null;

  const handleClose = () => {
    setShowPasscode(false);
    setShowConfirmPasscode(false);
    setAuthError('');
    onClose();
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (passcode.length < 10) {
      setAuthError('Choose an admin passcode with at least 10 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not save admin passcode.');
        void fetchAdminStatus();
        return;
      }

      setPasscode('');
      setConfirmPasscode('');
      setShowPasscode(false);
      setShowConfirmPasscode(false);
      setAdminToken(data.token);
      setStatusInfo({ isSetupRequired: false, configuredViaEnv: false });
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid admin passcode.');
        return;
      }

      setPasscode('');
      setShowPasscode(false);
      setAdminToken(data.token);
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Proceed with local session clear
      }
    }
    setAdminToken(null);
    setInquiries([]);
    setClients([]);
    setSubscribers([]);
    setPasscode('');
    setAuthError('');
  };

  const handleUpdateInquiryStatus = async (id: number, nextStatus: string) => {
    if (!adminToken) return;
    setSavingId(`inq-${id}`);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setInquiries((prev) => {
          const updated = prev.map((item) =>
            item.id === id ? { ...item, status: nextStatus } : item
          );
          const pending = updated.filter(
            (i) => i.status === 'Submitted' || i.status === 'Contacted' || i.status === 'Onboarding'
          ).length;
          setStats((s) => ({ ...s, pendingInquiries: pending }));
          return updated;
        });
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    if (!adminToken) return;
    setSavingId(`del-${id}`);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        setInquiries((prev) => {
          const updated = prev.filter((item) => item.id !== id);
          const pending = updated.filter(
            (i) => i.status === 'Submitted' || i.status === 'Contacted' || i.status === 'Onboarding'
          ).length;
          setStats((s) => ({
            ...s,
            totalInquiries: updated.length,
            pendingInquiries: pending,
          }));
          return updated;
        });
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdateClient = async (
    userId: number,
    patch: { preferredTier?: string; brokerStatus?: string }
  ) => {
    if (!adminToken) return;
    setSavingId(`usr-${userId}`);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { user?: UserProfile };
      if (res.ok && data.user) {
        setClients((prev) => prev.map((c) => (c.id === userId ? data.user! : c)));
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteSubscriber = async (subscriberId: number) => {
    if (!adminToken) return;
    setSavingId(`sub-${subscriberId}`);
    try {
      const res = await fetch(`/api/admin/newsletter/${subscriberId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        setSubscribers((prev) => {
          const updated = prev.filter((s) => s.id !== subscriberId);
          setStats((st) => ({ ...st, totalSubscribers: updated.length }));
          return updated;
        });
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-4 dark:bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Backend Admin Access"
    >
      <div className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-8 dark:border-white/15 dark:bg-[#0B1220]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-50 text-amber-700 dark:border-[#F2CE73]/30 dark:bg-[#F2CE73]/10 dark:text-[#F2CE73]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
                Knights Lead Innovation
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-[#060C16] sm:text-2xl dark:text-[#F8FAFC]">
                Backend Admin Console
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Backend Admin Console"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition-colors hover:text-[#060C16] dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!adminToken ? (
          <div className="mx-auto mt-6 max-w-md">
            {statusLoading ? (
              <div className="space-y-4">
                <SkeletonBlock className="h-6 w-48" />
                <SkeletonBlock className="h-11 w-full" />
                <SkeletonBlock className="h-11 w-full" />
              </div>
            ) : statusInfo?.isSetupRequired ? (
              <form onSubmit={handleSetupSubmit} className="space-y-4">
                <div className="rounded-xl border border-amber-400/40 bg-amber-50/70 p-4 text-sm leading-relaxed text-slate-700 dark:border-[#F2CE73]/30 dark:bg-[#F2CE73]/10 dark:text-slate-200">
                  <strong className="font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                    First-Run Admin Setup:
                  </strong>{' '}
                  Set a private admin passcode to lock your backend console. You can also override
                  this anytime via the <span className="font-mono">ADMIN_ACCESS_CODE</span> server
                  secret before publishing.
                </div>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Create Admin Passcode</span>
                  <div className="relative">
                    <input
                      type={showPasscode ? 'text' : 'password'}
                      required
                      minLength={10}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Minimum 10 characters"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((prev) => !prev)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-[#060C16] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Confirm Admin Passcode</span>
                  <div className="relative">
                    <input
                      type={showConfirmPasscode ? 'text' : 'password'}
                      required
                      minLength={10}
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      placeholder="Re-enter admin passcode"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPasscode((prev) => !prev)}
                      aria-label={
                        showConfirmPasscode ? 'Hide confirm passcode' : 'Show confirm passcode'
                      }
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-[#060C16] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showConfirmPasscode ? (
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
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5CD487] px-5 py-2.5 text-[15px] font-semibold text-[#060C16] transition-colors hover:bg-[#72dd99] disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  {authLoading ? 'Securing Backend...' : 'Claim & Open Backend Console'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                  Enter your server admin passcode to manage client inquiries, broker onboarding
                  status, and registered trader accounts.
                </p>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <span>Admin Passcode</span>
                  <div className="relative">
                    <input
                      type={showPasscode ? 'text' : 'password'}
                      required
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter admin passcode"
                      className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pr-11 pl-3.5 text-[15px] text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((prev) => !prev)}
                      aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                      className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-[#060C16] dark:text-slate-400 dark:hover:text-[#F8FAFC]"
                    >
                      {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#F2CE73] px-5 py-2.5 text-[15px] font-semibold text-[#060C16] transition-colors hover:bg-[#e5be5e] disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  {authLoading ? 'Verifying...' : 'Unlock Backend Console'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Registered Clients
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#060C16] tabular-nums dark:text-[#F8FAFC]">
                  {stats.totalUsers}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Requests
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                  {stats.totalInquiries}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Active Onboarding Leads
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums dark:text-[#5CD487]">
                  {stats.pendingInquiries}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Newsletter Emails
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold text-[#060C16] tabular-nums dark:text-[#F8FAFC]">
                  {stats.totalSubscribers}
                </div>
              </div>
            </div>

            {/* Tabs + Controls */}
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
              <div className="grid w-full grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 sm:flex sm:w-auto dark:border-white/[0.08] dark:bg-[#060C16]">
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className={`cursor-pointer truncate whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                    activeTab === 'inquiries'
                      ? 'bg-[#F2CE73] text-[#060C16]'
                      : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  Leads ({inquiries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('clients')}
                  className={`cursor-pointer truncate whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                    activeTab === 'clients'
                      ? 'bg-[#F2CE73] text-[#060C16]'
                      : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  Clients ({clients.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('newsletter')}
                  className={`cursor-pointer truncate whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
                    activeTab === 'newsletter'
                      ? 'bg-[#F2CE73] text-[#060C16]'
                      : 'text-slate-600 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                  }`}
                >
                  Newsletter ({subscribers.length})
                </button>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => void fetchOverview(adminToken)}
                  disabled={dataLoading}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-amber-600/50 dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={() => void handleAdminLogout()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-red-400/60 hover:text-red-600 dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300 dark:hover:border-red-400/40 dark:hover:text-red-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Lock & Sign Out
                </button>
              </div>
            </div>

            {/* Search & Status Filter */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === 'inquiries'
                      ? 'Search by client name, phone, service, or message...'
                      : activeTab === 'clients'
                        ? 'Search by name, email, phone, or Telegram...'
                        : 'Search subscriber email addresses...'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2 pr-3.5 pl-9 text-sm text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                />
              </div>

              {activeTab === 'inquiries' && (
                <select
                  aria-label="Filter leads by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                >
                  <option value="All" className="bg-white dark:bg-[#0B1220]">
                    All Statuses
                  </option>
                  {INQUIRY_STATUS_CHOICES.map((st) => (
                    <option key={st} value={st} className="bg-white dark:bg-[#0B1220]">
                      {st}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {dataError && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
              >
                {dataError}
              </div>
            )}

            {dataLoading ? (
              <InquirySkeletonList count={3} />
            ) : activeTab === 'inquiries' ? (
              filteredInquiries.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-center text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#060C16] dark:text-slate-400">
                  No matching inquiries or messages found.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredInquiries.map((inq) => {
                    const digits = toSafeWhatsAppDigits(inq.phone);
                    const replyUrl = digits
                      ? `https://wa.me/${digits}?text=${encodeURIComponent(
                          `Hello ${inq.fullName}, this is Knights Lead Innovation following up on your ${inq.serviceInterest} request.`
                        )}`
                      : null;

                    return (
                      <div
                        key={inq.id}
                        className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                              <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                                #{inq.id}
                              </span>
                              <span className="font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                                {inq.fullName}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="font-medium text-emerald-700 dark:text-[#5CD487]">
                                {inq.serviceInterest}
                              </span>
                            </div>
                            <p className="break-words text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                              {inq.phone} · {inq.tradingExperience}
                              {inq.accountEmail ? ` · Account: ${inq.accountEmail}` : ''}
                            </p>
                            {inq.message && (
                              <p className="break-words pt-1 text-sm text-slate-700 dark:text-slate-300">
                                {inq.message}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <select
                              aria-label={`Status for inquiry ${inq.id}`}
                              value={inq.status}
                              disabled={savingId === `inq-${inq.id}`}
                              onChange={(e) =>
                                void handleUpdateInquiryStatus(inq.id, e.target.value)
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/15 dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                            >
                              {INQUIRY_STATUS_CHOICES.map((st) => (
                                <option
                                  key={st}
                                  value={st}
                                  className="bg-white dark:bg-[#0B1220]"
                                >
                                  {st}
                                </option>
                              ))}
                            </select>

                            {replyUrl && (
                              <a
                                href={replyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-[#5CD487] px-2.5 py-1.5 text-xs font-semibold text-[#060C16] hover:bg-[#72dd99]"
                              >
                                Reply
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}

                            <button
                              type="button"
                              disabled={savingId === `del-${inq.id}`}
                              onClick={() => void handleDeleteInquiry(inq.id)}
                              aria-label={`Delete inquiry ${inq.id}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-400/60 hover:text-red-600 dark:border-white/10 dark:bg-[#0B1220] dark:text-slate-400 dark:hover:border-red-400/40 dark:hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : activeTab === 'clients' ? (
              filteredClients.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-center text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#060C16] dark:text-slate-400">
                  No registered client accounts match your search.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredClients.map((client) => (
                    <div
                      key={client.id}
                      className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/[0.08] dark:bg-[#060C16]"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                              {client.fullName}
                            </span>
                            <span className="font-mono text-xs text-amber-700 dark:text-[#F2CE73]">
                              {client.experienceLevel}
                            </span>
                          </div>
                          <p className="break-all text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                            {client.email}
                            {client.phone ? ` · ${client.phone}` : ''}
                            {client.telegramHandle ? ` · ${client.telegramHandle}` : ''}
                          </p>
                          {client.riskNotes && (
                            <p className="break-words pt-1 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                              Notes: {client.riskNotes}
                            </p>
                          )}
                        </div>

                        <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2">
                          <select
                            aria-label={`Preferred tier for ${client.fullName}`}
                            value={client.preferredTier}
                            disabled={savingId === `usr-${client.id}`}
                            onChange={(e) =>
                              void handleUpdateClient(client.id, { preferredTier: e.target.value })
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/15 dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                          >
                            {TIER_CHOICES.map((tier) => (
                              <option key={tier} value={tier} className="bg-white dark:bg-[#0B1220]">
                                {tier}
                              </option>
                            ))}
                          </select>

                          <select
                            aria-label={`Broker status for ${client.fullName}`}
                            value={client.brokerStatus}
                            disabled={savingId === `usr-${client.id}`}
                            onChange={(e) =>
                              void handleUpdateClient(client.id, { brokerStatus: e.target.value })
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/15 dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                          >
                            {BROKER_STATUS_CHOICES.map((st) => (
                              <option key={st} value={st} className="bg-white dark:bg-[#0B1220]">
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : filteredSubscribers.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-center text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#060C16] dark:text-slate-400">
                No newsletter subscribers yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredSubscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 dark:border-white/[0.08] dark:bg-[#060C16]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm font-medium text-[#060C16] dark:text-[#F8FAFC]">
                        {sub.email}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Subscribed {sub.createdAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingId === `sub-${sub.id}`}
                      onClick={() => void handleDeleteSubscriber(sub.id)}
                      aria-label={`Remove subscriber ${sub.email}`}
                      className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-red-400/60 hover:text-red-600 dark:border-white/10 dark:bg-[#0B1220] dark:text-slate-400 dark:hover:border-red-400/40 dark:hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
