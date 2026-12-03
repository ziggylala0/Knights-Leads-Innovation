import { motion } from 'motion/react';

interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className = '' }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-lg bg-slate-200 dark:bg-[#121D33] ${className}`}
    >
      <motion.div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent dark:via-[#F2CE73]/15"
        animate={{ x: ['0%', '200%'] }}
        transition={{
          duration: 1.35,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
}

export function InquirySkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-label="Loading inquiries">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#060C16]"
        >
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <SkeletonBlock className="h-4 w-10" />
              <SkeletonBlock className="h-4 w-36" />
              <SkeletonBlock className="h-4 w-20" />
            </div>
            <SkeletonBlock className="h-3.5 w-48" />
            <SkeletonBlock className="h-3.5 w-4/5" />
          </div>
          <SkeletonBlock className="h-8 w-8 shrink-0" />
        </div>
      ))}
    </div>
  );
}
