import { X } from 'lucide-react';
import { useState } from 'react';
import { CONTACT_DETAILS } from '../types/app';

type LegalDocKey = 'privacy' | 'terms' | 'risk';

const LEGAL_DOCS: Record<LegalDocKey, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Knights Lead Innovation collects only the contact, trading experience, and onboarding preferences you choose to submit through our registration form or inquiry form.',
      'Your details are used strictly to respond to your service request, support broker onboarding, and maintain your trader account. We do not sell client contact details to third parties.',
      `When you send your details via WhatsApp (${CONTACT_DETAILS.whatsappLocalDisplay}) or Telegram (${CONTACT_DETAILS.telegramLabel}), messaging is handled directly between you and our support desk.`,
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      'Knights Lead Innovation provides forex market education, automated trading guidance, custom Expert Advisor (EA) development, copy-trading tier orientation, and broker onboarding assistance.',
      'Clients retain full responsibility for their own broker accounts, KYC compliance, funding decisions, and risk limits. You must keep your personal broker login credentials confidential.',
      'Education, EAs, and signals are provided for informational and operational support purposes only and do not constitute personalized financial or investment advice.',
    ],
  },
  risk: {
    title: 'Risk Disclaimer',
    body: [
      'Trading foreign exchange (Forex), commodities, CFDs, automated strategies, Expert Advisors, and copy trading on margin carries a high level of risk and may not be suitable for all investors.',
      'Past performance—whether live, backtested, or illustrative—is not indicative of future results. Leverage can work both for and against you, and you may lose part or all of your deposited capital.',
      'Knights Lead Innovation never guarantees profits. Always trade responsibly with risk capital you can afford to lose.',
    ],
  },
};

export function Footer() {
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey | null>(null);
  return (
    <footer className="border-t border-slate-200 bg-slate-100 py-12 text-sm text-slate-600 sm:py-14 dark:border-white/[0.08] dark:bg-[#03060C] dark:text-slate-400">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-12 md:gap-10">
          <div className="space-y-3 sm:col-span-2 md:col-span-5">
            <div className="font-display text-lg font-bold tracking-[0.04em] uppercase">
              <span className="text-[#996306] dark:text-[#ECC052]">Knights Lead </span>
              <span className="text-[#15803D] dark:text-[#34D06B]">Innovation</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Simple forex training, hands-free automated systems, and live trade mirroring—built
              for both total beginners and experienced traders.
            </p>
            <p className="font-mono text-sm text-amber-700 dark:text-[#F2CE73]">
              {CONTACT_DETAILS.websiteDisplay}
            </p>
          </div>

          <div className="space-y-2.5 md:col-span-3">
            <h3 className="font-display text-xs font-semibold tracking-wider text-[#060C16] uppercase dark:text-[#F8FAFC]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#services" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  Services
                </a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  Why Knights Lead
                </a>
              </li>
              <li>
                <a href="#process" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#offers" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  Copy-Trading Levels
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-amber-700 dark:hover:text-[#F2CE73]">
                  Send Message / Inquire
                </a>
              </li>
            </ul>
          </div>

          <div className="min-w-0 space-y-2.5 md:col-span-4">
            <h3 className="font-display text-xs font-semibold tracking-wider text-[#060C16] uppercase dark:text-[#F8FAFC]">
              Direct Channels
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${CONTACT_DETAILS.whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-emerald-700 hover:underline dark:text-[#5CD487]"
                >
                  {CONTACT_DETAILS.whatsappDisplay}
                </a>
              </li>
              <li>
                Instagram:{' '}
                <a
                  href={CONTACT_DETAILS.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#060C16] hover:text-amber-700 dark:text-slate-200 dark:hover:text-[#F2CE73]"
                >
                  {CONTACT_DETAILS.instagramHandle}
                </a>
              </li>
              <li>
                Telegram:{' '}
                <a
                  href={CONTACT_DETAILS.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-mono text-amber-700 hover:underline dark:text-[#F2CE73]"
                >
                  {CONTACT_DETAILS.telegramLabel}
                </a>
              </li>
              <li className="break-all">Website: {CONTACT_DETAILS.websiteDisplay}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-600 dark:border-white/[0.08] dark:text-slate-400">
          <strong className="text-[#060C16] dark:text-slate-200">Risk Disclaimer:</strong> Forex
          trading, copy trading, automated trading, Expert Advisors, and trading signals involve risk
          and may not be suitable for everyone. Past performance does not guarantee future results.
          Clients may lose part or all of their trading capital. Knights Lead Innovation provides
          education, tools, and support, but does not guarantee profit. Only trade with funds you
          can afford to risk.
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-white/[0.06] dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              &copy; {new Date().getFullYear()} Knights Lead Innovation. All rights reserved.
            </span>
            <span className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveLegalDoc('privacy')}
                className="cursor-pointer font-medium text-slate-700 underline-offset-2 hover:text-amber-700 hover:underline dark:text-slate-300 dark:hover:text-[#F2CE73]"
              >
                Privacy.
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('terms')}
                className="cursor-pointer font-medium text-slate-700 underline-offset-2 hover:text-amber-700 hover:underline dark:text-slate-300 dark:hover:text-[#F2CE73]"
              >
                Terms.
              </button>
              <button
                type="button"
                onClick={() => setActiveLegalDoc('risk')}
                className="cursor-pointer font-medium text-slate-700 underline-offset-2 hover:text-amber-700 hover:underline dark:text-slate-300 dark:hover:text-[#F2CE73]"
              >
                Risk Disclaimer
              </button>
            </span>
          </div>
          <p className="font-mono text-amber-700 dark:text-[#F2CE73]">
            {CONTACT_DETAILS.websiteDisplay}
          </p>
        </div>
      </div>

      {activeLegalDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm dark:bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label={LEGAL_DOCS[activeLegalDoc].title}
        >
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0B1220]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
                  Knights Lead Innovation
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                  {LEGAL_DOCS[activeLegalDoc].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                aria-label="Close legal notice"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 hover:text-[#060C16] dark:border-white/10 dark:bg-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {LEGAL_DOCS[activeLegalDoc].body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
