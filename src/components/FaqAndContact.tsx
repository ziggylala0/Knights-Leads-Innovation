import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { FAQ_ITEMS } from '../data/content';
import {
  CONTACT_DETAILS,
  EXPERIENCE_CHOICES,
  SERVICE_CHOICES,
  type InquiryRecord,
  type UserProfile,
} from '../types/app';
import { SkeletonBlock } from './Skeleton';

interface FaqAndContactProps {
  authToken: string | null;
  user: UserProfile | null;
  preselectedService: string;
  preselectedMessage: string;
  onInquiryCreated: (inquiry: InquiryRecord) => void;
  onOpenPortal: () => void;
}

export function FaqAndContact({
  authToken,
  user,
  preselectedService,
  preselectedMessage,
  onInquiryCreated,
  onOpenPortal,
}: FaqAndContactProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState('');
  const [tradingExperience, setTradingExperience] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submissionProgress, setSubmissionProgress] = useState(0);
  const [submissionStage, setSubmissionStage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);
  const stageTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      stageTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedMessage) {
      setMessage(preselectedMessage);
    }
  }, [preselectedMessage]);

  useEffect(() => {
    if (user) {
      if (!fullName) setFullName(user.fullName);
      if (!phone && user.phone) setPhone(user.phone);
      if (!tradingExperience && user.experienceLevel) setTradingExperience(user.experienceLevel);
    }
  }, [user, fullName, phone, tradingExperience]);

  const validateForm = (): boolean => {
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return false;
    }
    if (phone.trim().length < 6) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return false;
    }
    if (!serviceInterest) {
      setErrorMsg('Please choose a service interest.');
      return false;
    }
    if (!tradingExperience) {
      setErrorMsg('Please select your trading experience.');
      return false;
    }
    return true;
  };

  const clearStageTimers = () => {
    stageTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    stageTimersRef.current = [];
  };

  const persistInquiry = async (keepalive = false) => {
    clearStageTimers();
    setSubmitting(true);
    setSubmissionProgress(22);
    setSubmissionStage('Validating inquiry details...');

    stageTimersRef.current.push(
      window.setTimeout(() => {
        setSubmissionProgress(58);
        setSubmissionStage('Saving inquiry securely...');
      }, 180),
      window.setTimeout(() => {
        setSubmissionProgress(88);
        setSubmissionStage('Preparing WhatsApp handoff...');
      }, 420)
    );

    const minVisualDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 680);
    });

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const [res] = await Promise.all([
        fetch('/api/inquiries', {
          method: 'POST',
          headers,
          keepalive,
          body: JSON.stringify({
            fullName: fullName.trim(),
            phone: phone.trim(),
            serviceInterest,
            tradingExperience,
            message: message.trim(),
          }),
        }),
        minVisualDelay,
      ]);

      const data = (await res.json()) as { inquiry?: InquiryRecord; error?: string };
      if (!res.ok || !data.inquiry) {
        if (!keepalive) {
          setErrorMsg(data.error || 'Could not send inquiry. Please try again.');
        }
        return;
      }

      setSubmissionProgress(100);
      setSubmittedRecord(data.inquiry);
      onInquiryCreated(data.inquiry);
      setMessage('');
    } catch {
      if (!keepalive) {
        setErrorMsg('Network error while saving your request.');
      }
    } finally {
      clearStageTimers();
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmittedRecord(null);

    if (!validateForm()) return;
    await persistInquiry(false);
  };

  const handleWhatsAppAction = (e: MouseEvent<HTMLAnchorElement>) => {
    setErrorMsg('');
    setSubmittedRecord(null);

    if (!validateForm()) {
      e.preventDefault();
      return;
    }

    void persistInquiry(true);
  };

  const whatsappText = encodeURIComponent(
    [
      'Hello Knights Lead Innovation, I would like to speak with your team.',
      submittedRecord ? `Inquiry Ref: #${submittedRecord.id}` : '',
      `Name: ${submittedRecord?.fullName || fullName.trim()}`,
      `Phone: ${submittedRecord?.phone || phone.trim()}`,
      `Service: ${submittedRecord?.serviceInterest || serviceInterest}`,
      `Experience: ${submittedRecord?.tradingExperience || tradingExperience}`,
      submittedRecord?.message || message.trim()
        ? `Message: ${submittedRecord?.message || message.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join('\n')
  );

  return (
    <>
      <section
        id="faq"
        className="border-b border-slate-200 bg-[#F8FAFC] py-14 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#060C16]"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-sm font-medium tracking-[0.14em] text-emerald-700 uppercase dark:text-[#5CD487]">
              Common Questions
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-4xl dark:text-[#F8FAFC]">
              Simple, honest answers before you start.
            </h2>
            <p className="mt-4 text-base text-slate-600 sm:text-lg dark:text-slate-300">
              Everything you want to know about learning forex, our automated system, and
              mirroring our trades.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-10 max-w-3xl divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs sm:mt-12 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none"
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-slate-50 sm:px-7 sm:py-5 dark:hover:bg-white/[0.02]"
                  >
                    <span className="font-display text-base font-semibold text-[#060C16] sm:text-lg dark:text-[#F8FAFC]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-amber-700 transition-transform duration-150 dark:text-[#F2CE73] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-[15px] leading-relaxed text-slate-600 sm:px-7 sm:pb-6 dark:text-slate-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <section
        id="contact"
        className="border-b border-slate-200 bg-slate-100/70 py-14 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#070E1A]"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-5 sm:gap-10 sm:px-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="min-w-0 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-5 dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none"
          >
            <div>
              <p className="text-sm font-medium tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
                Talk With Our Team
              </p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-3xl dark:text-[#F8FAFC]">
                Ready to start? Message us in one minute.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                Tell us whether you want to learn how to trade, set up our automated system, or
                mirror our live trades. We’ll message you right back on WhatsApp.
              </p>
            </div>

            <dl className="divide-y divide-slate-200 border-t border-slate-200 text-[15px] dark:divide-white/[0.07] dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5">
                <dt className="text-slate-500 dark:text-slate-400">WhatsApp</dt>
                <dd className="min-w-0">
                  <a
                    href={`https://wa.me/${CONTACT_DETAILS.whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-emerald-700 hover:underline dark:text-[#5CD487]"
                  >
                    {CONTACT_DETAILS.whatsappDisplay}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5">
                <dt className="text-slate-500 dark:text-slate-400">Telegram</dt>
                <dd className="min-w-0">
                  <a
                    href={CONTACT_DETAILS.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 break-all font-mono text-amber-700 hover:underline dark:text-[#F2CE73]"
                  >
                    {CONTACT_DETAILS.telegramLabel}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5">
                <dt className="text-slate-500 dark:text-slate-400">Instagram</dt>
                <dd className="min-w-0">
                  <a
                    href={CONTACT_DETAILS.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#060C16] hover:text-amber-700 dark:text-[#F8FAFC] dark:hover:text-[#F2CE73]"
                  >
                    {CONTACT_DETAILS.instagramHandle}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5">
                <dt className="text-slate-500 dark:text-slate-400">Website</dt>
                <dd className="min-w-0 break-all font-mono text-slate-700 dark:text-slate-200">
                  {CONTACT_DETAILS.websiteDisplay}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-[#060C16] dark:text-slate-400">
              Account safety reminder: Keep your broker login passwords private. Never share
              sensitive credentials unless you fully understand the authorization scope and risks.
            </div>

            {!user && (
              <div className="flex flex-col items-start gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.07]">
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  Ready to create your trader profile and track your inquiries?
                </span>
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="shrink-0 cursor-pointer whitespace-nowrap text-sm font-semibold text-amber-700 hover:underline dark:text-[#F2CE73]"
                >
                  Register Now
                </button>
              </div>
            )}
          </motion.div>

          {/* Right Column: Lead Form */}
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7 dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>Full name</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-base text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                />
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>Phone / WhatsApp number</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+2348034240221"
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-base text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>What would you like to do?</span>
                <select
                  required
                  value={serviceInterest}
                  onChange={(e) => setServiceInterest(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-base text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                >
                  <option
                    value=""
                    className="bg-white text-slate-500 dark:bg-[#0B1220] dark:text-slate-400"
                  >
                    Choose an option
                  </option>
                  {SERVICE_CHOICES.map((choice) => (
                    <option
                      key={choice}
                      value={choice}
                      className="bg-white text-[#060C16] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
                    >
                      {choice}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                <span>Your forex experience</span>
                <select
                  required
                  value={tradingExperience}
                  onChange={(e) => setTradingExperience(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-base text-[#060C16] focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:focus:border-[#F2CE73]"
                >
                  <option
                    value=""
                    className="bg-white text-slate-500 dark:bg-[#0B1220] dark:text-slate-400"
                  >
                    Select your level
                  </option>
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

            <label className="block space-y-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <span>Message</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your goal — e.g. learn from scratch, let your automated system trade for me, or mirror your trades..."
                className="w-full resize-y rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-base text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
              />
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
              >
                {errorMsg}
              </div>
            )}

            <AnimatePresence mode="wait">
              {submitting ? (
                <motion.div
                  key="inquiry-skeleton"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  role="status"
                  aria-live="polite"
                  className="space-y-3.5 rounded-xl border border-amber-500/40 bg-slate-50 p-4 dark:border-[#F2CE73]/30 dark:bg-[#060C16]/85"
                >
                  <div className="flex items-center justify-between gap-3 text-xs font-medium">
                    <span className="text-amber-700 dark:text-[#F2CE73]">
                      {submissionStage || 'Processing inquiry...'}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                      {submissionProgress}%
                    </span>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#5CD487] to-[#F2CE73]"
                      initial={{ width: '12%' }}
                      animate={{ width: `${submissionProgress}%` }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <SkeletonBlock className="h-4 w-56" />
                    <SkeletonBlock className="h-3.5 w-full" />
                    <SkeletonBlock className="h-3.5 w-4/5" />
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <SkeletonBlock className="h-9 w-40" />
                    <SkeletonBlock className="h-9 w-36" />
                  </div>
                </motion.div>
              ) : (
                submittedRecord && (
                  <motion.div
                    key={`inquiry-ready-${submittedRecord.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-slate-700 dark:border-[#5CD487]/35 dark:bg-[#5CD487]/10 dark:text-slate-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-emerald-700 tabular-nums dark:text-[#5CD487]">
                        Message ready on WhatsApp (Ref #{submittedRecord.id}).
                      </p>
                      <span className="font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
                        Saved · {submittedRecord.status}
                      </span>
                    </div>
                    <p>
                      Your request for{' '}
                      <strong className="text-[#060C16] dark:text-[#F8FAFC]">
                        {submittedRecord.serviceInterest}
                      </strong>{' '}
                      has been saved. If WhatsApp did not open automatically, use the links below:
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <a
                        href={`https://wa.me/${CONTACT_DETAILS.whatsappDigits}?text=${whatsappText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#5CD487] px-3.5 py-2 font-semibold text-[#060C16] hover:bg-[#72dd99]"
                      >
                        Open WhatsApp Chat
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <a
                        href={CONTACT_DETAILS.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-medium text-[#060C16] hover:border-amber-600/60 dark:border-white/15 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:hover:border-[#F2CE73]/50"
                      >
                        Open Telegram Bot
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={onOpenPortal}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-white px-3.5 py-2 font-medium text-amber-700 transition-colors hover:border-amber-600 dark:border-[#F2CE73]/30 dark:bg-[#060C16] dark:text-[#F2CE73] dark:hover:border-[#F2CE73]/60"
                      >
                        {user ? 'Track in My Account' : 'Register Now & Track'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )
              )}
            </AnimatePresence>

            <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
              <a
                href={`https://wa.me/${CONTACT_DETAILS.whatsappDigits}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppAction}
                aria-disabled={submitting}
                className={`relative inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-[#5CD487] px-6 py-2.5 text-[15px] font-semibold text-[#060C16] transition-colors hover:bg-[#72dd99] sm:w-auto ${
                  submitting ? 'opacity-90' : ''
                }`}
              >
                {submitting && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    animate={{ x: ['0%', '200%'] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2">
                  {submitting ? 'Preparing WhatsApp...' : 'Send Message on WhatsApp'}
                  <ExternalLink className="h-4 w-4" />
                </span>
              </a>

              <a
                href={CONTACT_DETAILS.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-amber-700 hover:underline sm:justify-start dark:text-[#F2CE73]"
              >
                Or message on Telegram
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.form>
        </div>
      </section>
    </>
  );
}
