import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BRAND_PILLARS,
  MARKET_WATCH_PAIRS,
  STRATEGY_MODELS,
  type StrategyModelProfile,
} from '../data/content';
import { SkeletonBlock } from './Skeleton';

interface HeroShowcaseProps {
  theme: 'dark' | 'light';
  onSelectService: (serviceValue: string) => void;
}

function buildSvgPath(values: number[], width: number, height: number, padding = 6): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = (width - padding * 2) / (values.length - 1);

  return values
    .map((val, idx) => {
      const x = padding + idx * stepX;
      const y = height - padding - ((val - min) / range) * (height - padding * 2);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function buildAreaPath(values: number[], width: number, height: number, padding = 6): string {
  const line = buildSvgPath(values, width, height, padding);
  const lastX = width - padding;
  return `${line} L${lastX.toFixed(1)},${height} L${padding},${height} Z`;
}

export function HeroShowcase({ theme, onSelectService }: HeroShowcaseProps) {
  const [selectedPairSymbol, setSelectedPairSymbol] = useState(MARKET_WATCH_PAIRS[0].symbol);
  const [activeModelId, setActiveModelId] = useState<StrategyModelProfile['id']>('balanced');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(5);
  const [watchSyncing, setWatchSyncing] = useState(false);
  const [chartLoading, setChartLoading] = useState(false);

  const watchTimerRef = useRef<number | null>(null);
  const chartTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (watchTimerRef.current) window.clearTimeout(watchTimerRef.current);
      if (chartTimerRef.current) window.clearTimeout(chartTimerRef.current);
    };
  }, []);

  const handleRefreshWatch = () => {
    if (watchTimerRef.current) window.clearTimeout(watchTimerRef.current);
    setWatchSyncing(true);
    watchTimerRef.current = window.setTimeout(() => {
      setWatchSyncing(false);
    }, 450);
  };

  const handleSwitchModel = (modelId: StrategyModelProfile['id']) => {
    if (modelId === activeModelId) return;
    if (chartTimerRef.current) window.clearTimeout(chartTimerRef.current);
    setChartLoading(true);
    setActiveModelId(modelId);
    chartTimerRef.current = window.setTimeout(() => {
      setChartLoading(false);
    }, 280);
  };

  const selectedPair =
    MARKET_WATCH_PAIRS.find((p) => p.symbol === selectedPairSymbol) ?? MARKET_WATCH_PAIRS[0];
  const activeModel =
    STRATEGY_MODELS.find((m) => m.id === activeModelId) ?? STRATEGY_MODELS[1];

  const chartMath = useMemo(() => {
    const w = 440;
    const h = 164;
    const padX = 16;
    const padY = 14;
    const allValues = [...activeModel.primarySeries, ...activeModel.benchmarkSeries];
    const min = Math.min(...allValues) - 2;
    const max = Math.max(...allValues) + 2;
    const range = max - min || 1;
    const stepX = (w - padX * 2) / (activeModel.primarySeries.length - 1);

    const toPoints = (series: number[]) =>
      series.map((v, idx) => ({
        x: padX + idx * stepX,
        y: h - padY - ((v - min) / range) * (h - padY * 2),
        value: v,
      }));

    const primaryPts = toPoints(activeModel.primarySeries);
    const benchPts = toPoints(activeModel.benchmarkSeries);

    const toSmoothPath = (pts: { x: number; y: number }[]) =>
      pts
        .map((pt, i) => {
          if (i === 0) return `M${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          const prev = pts[i - 1];
          const midX = (prev.x + pt.x) / 2;
          return `C${midX.toFixed(1)},${prev.y.toFixed(1)} ${midX.toFixed(1)},${pt.y.toFixed(1)} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ');

    return {
      w,
      h,
      primaryPts,
      benchPts,
      primaryPath: toSmoothPath(primaryPts),
      benchPath: toSmoothPath(benchPts),
    };
  }, [activeModel]);

  const activePointIdx = hoveredMonthIdx ?? activeModel.months.length - 1;
  const activePoint = chartMath.primaryPts[activePointIdx];

  const isDark = theme === 'dark';
  const goldStroke = isDark ? '#F2CE73' : '#B45309';
  const emeraldStroke = isDark ? '#5CD487' : '#059669';
  const gridStroke = isDark ? 'rgba(248, 250, 252, 0.06)' : 'rgba(15, 23, 42, 0.08)';
  const nodeFill = isDark ? '#060C16' : '#FFFFFF';

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200 bg-[#F8FAFC] pb-14 pt-10 transition-colors duration-200 dark:border-white/[0.06] dark:bg-[#060C16] sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      {/* Atmospheric top radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 65% 55% at 50% -8%, rgba(242, 206, 115, 0.16) 0%, rgba(92, 212, 135, 0.08) 42%, rgba(6, 12, 22, 0) 78%)'
            : 'radial-gradient(ellipse 65% 55% at 50% -8%, rgba(242, 206, 115, 0.24) 0%, rgba(92, 212, 135, 0.12) 42%, rgba(248, 250, 252, 0) 78%)',
        }}
      />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Centered Hero Proposition */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.14em] text-emerald-700 uppercase sm:text-sm dark:text-[#5CD487]">
            Beginner-Friendly Training · Hands-Free Automation · Trade Mirroring
          </p>

          <h1 className="mt-4 text-balance font-display text-[32px] leading-[1.14] font-semibold tracking-[-0.03em] text-[#060C16] sm:mt-5 sm:text-5xl lg:text-[58px] lg:leading-[1.08] dark:text-[#F8FAFC]">
            Learn how to make money from forex.{' '}
            <span className="text-amber-700 dark:text-[#F2CE73]">
              Let our automated system trade for you.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:mt-6 sm:text-xl dark:text-slate-300">
            Zero experience? No problem. Whether you want to learn the market step by step, let our
            automated system trade for you, or mirror our live trades automatically, we make getting
            started simple.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
            <a
              href="#contact"
              className="inline-flex min-h-[48px] w-full items-center justify-center whitespace-nowrap rounded-lg bg-[#5CD487] px-6 py-3 text-[15px] font-semibold text-[#060C16] transition-colors duration-150 hover:bg-[#49c576] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CD487] sm:w-auto"
            >
              Start on WhatsApp
            </a>
            <a
              href="#services"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-6 py-3 text-[15px] font-medium text-[#060C16] transition-colors duration-150 hover:border-amber-600 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2CE73] sm:w-auto dark:border-white/15 dark:bg-[#0B1220] dark:text-[#F8FAFC] dark:hover:border-[#F2CE73]/60 dark:hover:text-[#F2CE73]"
            >
              See Ways to Earn
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* 3-Column Trading Showcase (Focal chart first on tablet, centered on desktop) */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-14 md:grid-cols-2 lg:grid-cols-12 lg:items-stretch">
          {/* Left Column: Forex Markets + Risk Discipline */}
          <div className="order-2 flex min-w-0 flex-col gap-5 lg:order-1 lg:col-span-3">
            <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#0B1220]/90 dark:shadow-none">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3.5 dark:border-white/[0.06]">
                <h2 className="font-display text-[15px] font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                  Top Markets We Watch
                </h2>
                <button
                  type="button"
                  onClick={handleRefreshWatch}
                  aria-label="Refresh top markets"
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-amber-700 hover:underline dark:text-[#F2CE73]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${watchSyncing ? 'animate-spin' : ''}`} />
                  Sync
                </button>
              </div>

              <div className="mt-3.5 space-y-2">
                {watchSyncing
                  ? Array.from({ length: 3 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5"
                      >
                        <div className="space-y-1.5">
                          <SkeletonBlock className="h-3.5 w-16" />
                          <SkeletonBlock className="h-3 w-20" />
                        </div>
                        <SkeletonBlock className="h-5 w-14" />
                        <SkeletonBlock className="h-3.5 w-11" />
                      </div>
                    ))
                  : MARKET_WATCH_PAIRS.map((pair) => {
                      const isActive = pair.symbol === selectedPair.symbol;
                      const strokeColor = pair.positive ? emeraldStroke : goldStroke;
                      return (
                        <button
                          key={pair.symbol}
                          type="button"
                          onClick={() => setSelectedPairSymbol(pair.symbol)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                            isActive
                              ? 'bg-slate-100 ring-1 ring-slate-300 dark:bg-white/[0.06] dark:ring-white/10'
                              : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-sm font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                              {pair.symbol}
                            </div>
                            <div className="truncate text-xs text-slate-600 dark:text-slate-400">
                              {pair.spread}
                            </div>
                          </div>

                          <svg
                            width="54"
                            height="24"
                            viewBox="0 0 56 24"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0"
                          >
                            <path
                              d={buildSvgPath(pair.points, 56, 24, 3)}
                              stroke={strokeColor}
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>

                          <div className="text-right font-mono tabular-nums">
                            <div
                              className={`text-xs font-semibold ${
                                pair.positive
                                  ? 'text-emerald-700 dark:text-[#5CD487]'
                                  : 'text-amber-700 dark:text-[#F2CE73]'
                              }`}
                            >
                              {pair.changeLabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#0B1220]/90 dark:shadow-none">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Best Trading Window</span>
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-[#5CD487]">
                  {selectedPair.symbol}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <div className="font-display text-lg font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                  {selectedPair.session}
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Built-in safety habit: we keep each trade small so one bad move never hurts your
                account.
              </p>
              <svg
                viewBox="0 0 220 46"
                className="mt-3 h-11 w-full"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={emeraldStroke} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={emeraldStroke} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={buildAreaPath(selectedPair.points, 220, 46, 4)}
                  fill="url(#emeraldFill)"
                />
                <path
                  d={buildSvgPath(selectedPair.points, 220, 46, 4)}
                  stroke={emeraldStroke}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Center Wide Focal Card: Interactive Risk & Automation Structure Chart */}
          <div className="order-1 flex min-w-0 flex-col justify-between rounded-2xl border border-amber-500/40 bg-white p-5 shadow-xs sm:p-7 md:col-span-2 lg:order-2 lg:col-span-6 dark:border-[#F2CE73]/30 dark:bg-[#0B1220]/95 dark:shadow-none">
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-400">
                    Pick Your Comfort Pace · Sample Growth Path
                  </span>
                  <h2 className="mt-1 font-mono text-2xl font-semibold tracking-tight text-[#060C16] tabular-nums sm:text-3xl dark:text-[#F8FAFC]">
                    {activeModel.headlineMetric}
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Trading pace options"
                  className="grid w-full grid-cols-3 rounded-lg border border-slate-200 bg-slate-100 p-1 sm:inline-flex sm:w-auto dark:border-white/[0.08] dark:bg-[#060C16]"
                >
                  {STRATEGY_MODELS.map((model) => {
                    const active = model.id === activeModel.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSwitchModel(model.id)}
                        className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-1.5 text-center text-xs font-medium transition-colors duration-150 sm:px-3 ${
                          active
                            ? 'bg-[#F2CE73] text-[#060C16] font-semibold'
                            : 'text-slate-700 hover:text-[#060C16] dark:text-slate-300 dark:hover:text-[#F8FAFC]'
                        }`}
                      >
                        {model.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 sm:text-sm dark:text-slate-400">
                <span>{activeModel.subMetric}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="font-mono font-medium text-emerald-700 tabular-nums dark:text-[#5CD487]">
                  Protection: {activeModel.maxDrawdownCap}
                </span>
              </div>
            </div>

            {/* Dual-Curve SVG Chart with Skeleton Transition */}
            <div className="relative mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-white/[0.06] dark:bg-[#060C16]/70">
              {chartLoading ? (
                <div className="space-y-4 py-1" aria-label="Updating plan preview">
                  <div className="flex items-center justify-between gap-2">
                    <SkeletonBlock className="h-4 w-40 sm:w-56" />
                    <SkeletonBlock className="h-4 w-20 sm:w-28" />
                  </div>
                  <SkeletonBlock className="h-40 w-full rounded-xl sm:h-44" />
                  <div className="grid grid-cols-8 gap-1 pt-2 sm:gap-2">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <SkeletonBlock key={idx} className="h-8 w-full" />
                    ))}
                  </div>
                </div>
              ) : (
                <motion.div
                  key={activeModel.id}
                  initial={{ opacity: 0.45 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="mb-2.5 flex flex-col gap-0.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
                    <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                      {activeModel.months[activePointIdx]} · Consistency Score:{' '}
                      {activePoint ? activePoint.value : 0}
                    </span>
                    <span className="text-[11px] sm:text-xs">Tap any point to preview</span>
                  </div>

                  <svg
                    viewBox={`0 0 ${chartMath.w} ${chartMath.h}`}
                    className="h-40 w-full overflow-hidden sm:h-44"
                    role="img"
                    aria-label="Sample steady account growth chart"
                  >
                    {[0.25, 0.5, 0.75].map((ratio) => (
                      <line
                        key={ratio}
                        x1="12"
                        x2={chartMath.w - 12}
                        y1={chartMath.h * ratio}
                        y2={chartMath.h * ratio}
                        stroke={gridStroke}
                        strokeDasharray="4 4"
                      />
                    ))}

                    <path
                      d={chartMath.benchPath}
                      fill="none"
                      stroke={emeraldStroke}
                      strokeOpacity="0.7"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d={chartMath.primaryPath}
                      fill="none"
                      stroke={goldStroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {chartMath.primaryPts.map((pt, idx) => {
                      const isSelected = idx === activePointIdx;
                      return (
                        <g
                          key={activeModel.months[idx]}
                          onMouseEnter={() => setHoveredMonthIdx(idx)}
                          onClick={() => setHoveredMonthIdx(idx)}
                          className="cursor-pointer"
                        >
                          <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isSelected ? 5 : 3}
                            fill={isSelected ? goldStroke : nodeFill}
                            stroke={goldStroke}
                            strokeWidth="2"
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Session Activity Histogram */}
                  <div className="mt-3 grid grid-cols-8 gap-1 border-t border-slate-200 pt-3 sm:gap-2 dark:border-white/[0.06]">
                    {activeModel.bars.map((barVal, idx) => {
                      const isHighlighted = idx === activePointIdx;
                      return (
                        <button
                          key={activeModel.months[idx]}
                          type="button"
                          onClick={() => setHoveredMonthIdx(idx)}
                          className="group flex min-w-0 cursor-pointer flex-col items-center gap-1.5"
                        >
                          <div className="flex h-8 w-full items-end justify-center">
                            <div
                              className={`w-2 rounded-t transition-colors duration-150 sm:w-2.5 ${
                                isHighlighted
                                  ? 'bg-amber-600 dark:bg-[#F2CE73]'
                                  : 'bg-slate-300 group-hover:bg-emerald-500/70 dark:bg-white/15 dark:group-hover:bg-[#5CD487]/60'
                              }`}
                              style={{ height: `${Math.max(20, barVal)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[10px] text-slate-600 sm:text-xs dark:text-slate-400">
                            {activeModel.months[idx]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Column: Hands-Free Automation & Mirror Our Trades */}
          <div className="order-3 flex min-w-0 flex-col gap-5 lg:col-span-3">
            <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#0B1220]/90 dark:shadow-none">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Hands-Free Software</span>
                <span className="font-mono font-semibold text-emerald-700 dark:text-[#5CD487]">
                  Automated
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                Let Our Automated System Trade for You
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                No time to watch charts? Our automated software watches the market and places trades
                with built-in safety stops.
              </p>
              <svg
                viewBox="0 0 220 56"
                className="mt-4 h-14 w-full"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={goldStroke} stopOpacity="0.25" />
                    <stop offset="100%" stopColor={goldStroke} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={buildAreaPath([14, 18, 17, 23, 22, 28, 27, 34], 220, 56, 4)}
                  fill="url(#goldFill)"
                />
                <path
                  d={buildSvgPath([14, 18, 17, 23, 22, 28, 27, 34], 220, 56, 4)}
                  stroke={goldStroke}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <a
                href="#contact"
                onClick={() => onSelectService('Automated Trading')}
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-amber-700 hover:underline dark:text-[#F2CE73]"
              >
                Get Automated Access
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-white/[0.08] dark:bg-[#0B1220]/90 dark:shadow-none">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">Mirror Our Trades</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums dark:text-[#F2CE73]">
                  5 Levels
                </span>
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-[#060C16] tabular-nums dark:text-[#F8FAFC]">
                $100 – $20,000
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                How would you like to mirror our trades automatically? Pick a starting level and let
                our team set you up.
              </p>
              <a
                href="#offers"
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline dark:text-[#5CD487]"
              >
                See Starting Levels
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Brand Pillars Strip */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 px-1 pt-9 sm:px-0 md:grid-cols-3 md:gap-8 dark:border-white/[0.08]">
          {BRAND_PILLARS.map((pillar) => (
            <div key={pillar.title} className="space-y-2">
              <h3 className="font-display text-lg font-semibold text-[#060C16] dark:text-[#F8FAFC]">
                {pillar.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
