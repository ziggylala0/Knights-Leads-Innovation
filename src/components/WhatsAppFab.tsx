import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { CONTACT_DETAILS } from '../types/app';

const DEFAULT_WHATSAPP_MESSAGE = encodeURIComponent(
  'Hello Knights Lead Innovation, I would like to speak with your team about your forex services.'
);

export function WhatsAppFab() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const heroEl = document.getElementById('top');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        const headerOffset = 112;
        setShowBackToTop(rect.bottom <= headerOffset);
      } else {
        setShowBackToTop(window.scrollY > window.innerHeight * 0.85);
      }
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  const handleBackToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const href = `https://wa.me/${CONTACT_DETAILS.whatsappDigits}?text=${DEFAULT_WHATSAPP_MESSAGE}`;

  return (
    <div className="pointer-events-none fixed bottom-5 right-4 z-30 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            onClick={handleBackToTop}
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Back to top"
            title="Back to top"
            className="pointer-events-auto inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border border-slate-300 bg-white/95 text-[#060C16] shadow-lg shadow-slate-950/15 backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-600 hover:text-amber-700 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] dark:border-[#F2CE73]/30 dark:bg-[#0B1220]/95 dark:text-[#F2CE73] dark:shadow-black/55 dark:hover:border-[#F2CE73]"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Knights Lead Innovation on WhatsApp"
        title="Chat on WhatsApp"
        className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-700/20 bg-[#5CD487] text-[#060C16] shadow-lg shadow-emerald-950/20 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#49c576] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] sm:h-12 sm:w-auto sm:gap-2.5 sm:px-4 dark:border-[#5CD487]/40 dark:shadow-black/50"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5 shrink-0"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">
          WhatsApp
        </span>
      </a>
    </div>
  );
}
