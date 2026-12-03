import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { COPY_TIERS, HOW_IT_WORKS_STEPS } from '../data/content';

const STEP_GUIDANCE = [
  'Tell us if you have zero experience or already trade—and whether you want to learn forex, use our automated system, or mirror our trades.',
  'Our team recommends the easiest starting option matched to your goals and budget—never pushing complicated tools you do not need.',
  'Follow our plain-English walkthrough to open and verify your own personal broker account so your money always stays under your name.',
  'Join your beginner or pro classes, turn on your automated trading software, or link your account to mirror our live trades automatically.',
  'Watch your progress with real human support on WhatsApp whenever you want to adjust settings or ask a question.',
];

interface ProcessAndOffersProps {
  onSelectCopyTier: (tierName: string, minDeposit: string) => void;
}

export function ProcessAndOffers({ onSelectCopyTier }: ProcessAndOffersProps) {
  const [activeStep, setActiveStep] = useState(0);
  const progressFraction = activeStep / (HOW_IT_WORKS_STEPS.length - 1);

  return (
    <>
      <section
        id="process"
        className="border-b border-slate-200 bg-[#F8FAFC] py-14 transition-colors duration-200 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#060C16]"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <p className="text-sm font-semibold tracking-[0.14em] text-emerald-700 uppercase dark:text-[#5CD487]">
                How It Works
              </p>
              <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-4xl dark:text-[#F8FAFC]">
                Five simple steps from zero to live.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
                No confusing setup. Tap any step below to see how fast you can start learning,
                automating, or mirroring our trades.
              </p>
            </motion.div>

            <div className="space-y-2 lg:space-y-0">
              <div className="flex flex-wrap items-center gap-3 font-mono text-sm text-slate-600 tabular-nums dark:text-slate-400">
                <span>
                  Step {String(activeStep + 1).padStart(2, '0')} of{' '}
                  {String(HOW_IT_WORKS_STEPS.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-700 dark:text-[#F2CE73]">
                  {Math.round(((activeStep + 1) / HOW_IT_WORKS_STEPS.length) * 100)}% Guided Path
                </span>
              </div>
              {/* Compact Mobile & Tablet Progress Bar */}
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 lg:hidden dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5CD487] to-[#F2CE73] transition-all duration-300"
                  style={{
                    width: `${((activeStep + 1) / HOW_IT_WORKS_STEPS.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Desktop Horizontal Progress Rail */}
          <div className="mt-12 hidden lg:block">
            <div className="relative px-8">
              <div
                aria-hidden="true"
                className="absolute left-12 right-12 top-5 h-[2px] bg-slate-200 dark:bg-white/10"
              >
                <motion.div
                  className="h-full origin-left bg-gradient-to-r from-[#5CD487] to-[#F2CE73]"
                  initial={false}
                  animate={{ scaleX: progressFraction }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>

              <div className="relative grid grid-cols-5 gap-4">
                {HOW_IT_WORKS_STEPS.map((item, index) => {
                  const isCompleted = index < activeStep;
                  const isActive = index === activeStep;

                  return (
                    <button
                      key={item.step}
                      type="button"
                      onClick={() => setActiveStep(index)}
                      aria-current={isActive ? 'step' : undefined}
                      className="group flex cursor-pointer flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2CE73]"
                    >
                      <span
                        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors duration-150 ${
                          isActive
                            ? 'border-[#F2CE73] bg-[#F2CE73] text-[#060C16]'
                            : isCompleted
                              ? 'border-[#5CD487] bg-[#5CD487] text-[#060C16]'
                              : 'border-slate-300 bg-white text-slate-700 group-hover:border-amber-500 group-hover:text-[#060C16] dark:border-white/15 dark:bg-[#0B1220] dark:text-slate-300 dark:group-hover:border-[#F2CE73]/50 dark:group-hover:text-[#F8FAFC]'
                        }`}
                      >
                        {isCompleted ? <Check className="h-4 w-4 stroke-[2.5]" /> : item.step}
                      </span>
                      <span
                        className={`mt-3 font-display text-[15px] font-semibold transition-colors ${
                          isActive
                            ? 'text-amber-700 dark:text-[#F2CE73]'
                            : isCompleted
                              ? 'text-emerald-700 dark:text-[#5CD487]'
                              : 'text-slate-700 group-hover:text-[#060C16] dark:text-slate-300 dark:group-hover:text-[#F8FAFC]'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-8 lg:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((item, index) => {
              const isCompleted = index < activeStep;
              const isActive = index === activeStep;

              return (
                <motion.button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-6 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] ${
                    isActive
                      ? 'border-amber-500 bg-amber-50/70 dark:border-[#F2CE73]/60 dark:bg-[#0D1728]'
                      : isCompleted
                        ? 'border-emerald-500/50 bg-white dark:border-[#5CD487]/35 dark:bg-[#0B1220]'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0B1220] dark:hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isActive
                            ? 'text-amber-700 dark:text-[#F2CE73]'
                            : isCompleted
                              ? 'text-emerald-700 dark:text-[#5CD487]'
                              : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Step {item.step}
                      </span>
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {isActive ? 'Current' : isCompleted ? 'Completed' : 'Upcoming'}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Active Step Detail & Stepper Controls */}
          <div className="mt-6 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-7 dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none">
            <div className="max-w-2xl space-y-1.5">
              <div className="font-mono text-sm font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                Step {HOW_IT_WORKS_STEPS[activeStep].step} ·{' '}
                {HOW_IT_WORKS_STEPS[activeStep].title}
              </div>
              <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                {STEP_GUIDANCE[activeStep]}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
                disabled={activeStep === 0}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-[#060C16] transition-colors hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 dark:border-white/15 dark:bg-[#060C16] dark:text-[#F8FAFC] dark:hover:border-white/30"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              {activeStep < HOW_IT_WORKS_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setActiveStep((prev) => Math.min(HOW_IT_WORKS_STEPS.length - 1, prev + 1))
                  }
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#F2CE73] px-3.5 py-2 text-sm font-semibold text-[#060C16] transition-colors hover:bg-[#e5be5e] sm:px-4"
                >
                  Next Step
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <a
                  href="#contact"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#5CD487] px-3.5 py-2 text-sm font-semibold text-[#060C16] transition-colors hover:bg-[#49c576] sm:px-4"
                >
                  Start Step 01
                  <ArrowRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="offers"
        className="border-b border-slate-200 bg-slate-100/70 py-14 transition-colors duration-200 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#070E1A]"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
                Mirror Our Trades · Starting Levels
              </p>
              <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-4xl dark:text-[#F8FAFC]">
                How would you like to mirror our trades?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
                Start with the deposit level you feel comfortable with—from $100 upwards. Your
                money stays in your own account while every trade we take mirrors to yours
                automatically.
              </p>
            </div>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {COPY_TIERS.map((tier, index) => (
              <motion.article
                key={tier.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-colors duration-150 ${
                  tier.featured
                    ? 'border-emerald-500/70 bg-emerald-50/70 dark:border-[#5CD487]/60 dark:bg-[#0D1728]'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#0B1220] dark:hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-amber-700 dark:text-[#F2CE73]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="text-xs font-semibold text-emerald-700 dark:text-[#5CD487]">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="mt-4 font-mono text-3xl font-semibold text-[#060C16] tabular-nums dark:text-[#F8FAFC]">
                    {tier.minDeposit}
                  </div>
                  <div className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                    minimum deposit
                  </div>

                  <p className="mt-4 text-[15px] font-medium text-[#060C16] dark:text-slate-200">
                    {tier.positioning}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {tier.summary}
                  </p>
                </div>

                <a
                  href="#contact"
                  onClick={() => onSelectCopyTier(tier.name, tier.minDeposit)}
                  className={`mt-6 inline-flex min-h-[42px] w-full items-center justify-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                    tier.featured
                      ? 'bg-[#5CD487] text-[#060C16] hover:bg-[#49c576]'
                      : 'border border-slate-300 bg-slate-50 text-[#060C16] hover:border-amber-600 hover:text-amber-700 dark:border-white/15 dark:bg-white/[0.03] dark:text-[#F8FAFC] dark:hover:border-[#F2CE73]/50 dark:hover:text-[#F2CE73]'
                  }`}
                >
                  Select {tier.name}
                </a>
              </motion.article>
            ))}
          </div>

          <p className="mt-8 rounded-xl border border-amber-500/40 bg-amber-50/80 px-6 py-5 text-sm leading-relaxed text-slate-800 dark:border-[#F2CE73]/25 dark:bg-[#F2CE73]/[0.05] dark:text-slate-300">
            Important note: Trade mirroring links your own broker account to our live trades.
            All market trading carries risk and profit is never guaranteed, so our team walks you
            through safety settings before you begin.
          </p>
        </div>
      </section>
    </>
  );
}
