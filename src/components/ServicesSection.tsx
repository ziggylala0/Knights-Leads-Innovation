import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { SERVICES, WHY_CHOOSE_POINTS } from '../data/content';

interface ServicesSectionProps {
  onSelectService: (serviceValue: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <>
      <section
        id="services"
        className="border-b border-slate-200 bg-[#F8FAFC] py-14 transition-colors duration-200 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#060C16]"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-sm font-semibold tracking-[0.14em] text-emerald-700 uppercase dark:text-[#5CD487]">
              Ways to Get Started
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-4xl dark:text-[#F8FAFC]">
              Learn the market, automate your trades, or mirror ours.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
              Whether you are starting from scratch or already trade, choose the simplest path to
              put the forex market to work for you.
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, index) => (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.4,
                  delay: (index % 3) * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-colors duration-150 hover:border-amber-500/60 sm:p-7 dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none dark:hover:border-[#F2CE73]/40"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                    {service.number}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/[0.06]">
                  <a
                    href="#contact"
                    onClick={() => onSelectService(service.serviceValue)}
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-[#5CD487] dark:hover:text-[#7de0a0]"
                  >
                    {service.ctaLabel}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="why-us"
        className="border-b border-slate-200 bg-slate-100/70 py-14 transition-colors duration-200 sm:py-20 lg:py-24 dark:border-white/[0.06] dark:bg-[#070E1A]"
      >
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-sm font-semibold tracking-[0.14em] text-amber-700 uppercase dark:text-[#F2CE73]">
              Why People Trust Us
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.02em] text-[#060C16] sm:text-4xl dark:text-[#F8FAFC]">
              Simple enough for beginners. Powerful enough for pros.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
              Most people lose money in forex because they jump in blind, guess trades, or don’t
              know how to protect their balance. We give you clear guidance, proven software, or a
              direct way to mirror our trades—without the confusion.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#contact"
                className="inline-flex min-h-[46px] w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#F2CE73] px-5 py-2.5 text-[15px] font-semibold text-[#060C16] transition-colors hover:bg-[#e5be5e] sm:w-auto"
              >
                Help Me Choose My Path
              </a>
              <a
                href="#process"
                className="inline-flex min-h-[46px] w-full items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-medium text-[#060C16] transition-colors hover:border-slate-400 sm:w-auto dark:border-white/15 dark:bg-transparent dark:text-[#F8FAFC] dark:hover:border-white/30"
              >
                See How It Works
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-7 dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-[#0B1220] dark:shadow-none"
          >
            {WHY_CHOOSE_POINTS.map((point) => (
              <div key={point.index} className="flex flex-col gap-2.5 p-6 sm:flex-row sm:gap-6 sm:p-8">
                <span className="font-mono text-sm font-semibold text-emerald-700 tabular-nums dark:text-[#5CD487]">
                  {point.index}
                </span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {point.description}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
    </>
  );
}
