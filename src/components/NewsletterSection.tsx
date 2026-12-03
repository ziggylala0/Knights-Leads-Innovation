import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import type { UserProfile } from '../types/app';
import { SkeletonBlock } from './Skeleton';

interface NewsletterSectionProps {
  user: UserProfile | null;
}

export function NewsletterSection({ user }: NewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [subscribedResult, setSubscribedResult] = useState<{
    email: string;
    alreadySubscribed: boolean;
  } | null>(null);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, email]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubscribedResult(null);

    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const minVisualDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 420);
    });

    try {
      const [res] = await Promise.all([
        fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalized, source: 'landing_newsletter' }),
        }),
        minVisualDelay,
      ]);

      const data = (await res.json()) as {
        subscribed?: boolean;
        alreadySubscribed?: boolean;
        email?: string;
        error?: string;
      };

      if (!res.ok || !data.subscribed) {
        setErrorMsg(data.error || 'Could not subscribe right now. Please try again.');
        return;
      }

      setSubscribedResult({
        email: data.email || normalized,
        alreadySubscribed: Boolean(data.alreadySubscribed),
      });
      setEmail('');
    } catch {
      setErrorMsg('Network error while subscribing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="border-b border-slate-200 bg-[#F8FAFC] py-14 transition-colors duration-200 sm:py-16 lg:py-20 dark:border-white/[0.06] dark:bg-[#060C16]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-amber-500/35 bg-white p-6 shadow-xs sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10 dark:border-[#F2CE73]/25 dark:bg-[#0B1220] dark:shadow-none">
          {/* Left Copy */}
          <div className="space-y-3 lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-emerald-700 uppercase sm:text-sm dark:text-[#5CD487]">
              Free Weekly Tips &amp; Updates
            </p>
            <h2
              id="newsletter-heading"
              className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-3xl dark:text-[#F8FAFC]"
            >
              Get simple market tips and automation updates by email.
            </h2>
            <p className="text-[15px] leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
              Not ready to start today? Join our email list for easy-to-read tips on making money in
              forex, new automated system releases, and trade-mirroring spots—zero spam.
            </p>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-6">
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <label htmlFor="newsletter-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email address
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <div className="relative flex-1">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="newsletter-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-lg border border-slate-300 bg-[#F8FAFC] pr-3.5 pl-10 text-base text-[#060C16] placeholder:text-slate-400 focus:border-amber-600 focus:outline-none dark:border-white/10 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:placeholder:text-slate-500 dark:focus:border-[#F2CE73]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#F2CE73] px-6 text-[15px] font-semibold text-[#060C16] transition-colors duration-150 hover:bg-[#e5be5e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] disabled:opacity-70"
                >
                  {submitting ? 'Subscribing...' : 'Subscribe'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200"
                >
                  {errorMsg}
                </div>
              )}

              <AnimatePresence mode="wait">
                {submitting ? (
                  <motion.div
                    key="newsletter-loading"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.08] dark:bg-[#060C16]"
                  >
                    <SkeletonBlock className="h-3.5 w-44" />
                    <SkeletonBlock className="h-3 w-3/4" />
                  </motion.div>
                ) : (
                  subscribedResult && (
                    <motion.div
                      key="newsletter-success"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      role="status"
                      className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-sm text-slate-700 dark:border-[#5CD487]/35 dark:bg-[#5CD487]/10 dark:text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-[#5CD487]" />
                      <div>
                        <p className="font-semibold text-emerald-700 dark:text-[#5CD487]">
                          {subscribedResult.alreadySubscribed
                            ? 'Already subscribed to updates.'
                            : 'Subscribed to Knights Lead Innovation updates.'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                          {subscribedResult.email} is confirmed on our mailing list.
                        </p>
                      </div>
                    </motion.div>
                  )
                )}
              </AnimatePresence>

              <p className="text-xs text-slate-600 dark:text-slate-400">
                Educational and product updates only. We respect your privacy and never share your
                email.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
