import type { CopyTier, FaqItem, ServiceItem } from '../types/app';

/* ------------------------------------------------------------------ */
/* Hero showcase                                                       */
/* ------------------------------------------------------------------ */

export interface MarketWatchPair {
  symbol: string;
  spread: string;
  session: string;
  changeLabel: string;
  positive: boolean;
  points: number[];
}

export const MARKET_WATCH_PAIRS: MarketWatchPair[] = [
  {
    symbol: 'EUR/USD',
    spread: '0.8 pips',
    session: 'London / New York overlap',
    changeLabel: '+0.42%',
    positive: true,
    points: [12, 14, 13, 16, 15, 18, 17, 20, 19, 22],
  },
  {
    symbol: 'GBP/USD',
    spread: '1.1 pips',
    session: 'London session',
    changeLabel: '+0.27%',
    positive: true,
    points: [20, 19, 21, 20, 23, 22, 24, 23, 25, 26],
  },
  {
    symbol: 'USD/JPY',
    spread: '0.9 pips',
    session: 'Tokyo session',
    changeLabel: '-0.18%',
    positive: false,
    points: [26, 25, 27, 24, 23, 24, 22, 21, 22, 20],
  },
  {
    symbol: 'XAU/USD',
    spread: '2.4 pips',
    session: 'New York session',
    changeLabel: '+0.65%',
    positive: true,
    points: [10, 12, 11, 14, 16, 15, 18, 21, 20, 24],
  },
];

export interface StrategyModelProfile {
  id: 'conservative' | 'balanced' | 'growth';
  label: string;
  headlineMetric: string;
  subMetric: string;
  maxDrawdownCap: string;
  months: string[];
  primarySeries: number[];
  benchmarkSeries: number[];
  bars: number[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];

export const STRATEGY_MODELS: StrategyModelProfile[] = [
  {
    id: 'conservative',
    label: 'Conservative',
    headlineMetric: 'Steady, low-risk growth',
    subMetric: 'Lower exposure per trade',
    maxDrawdownCap: '5% max drawdown',
    months: MONTHS,
    primarySeries: [62, 64, 65, 67, 68, 70, 71, 73],
    benchmarkSeries: [60, 61, 61, 62, 63, 63, 64, 65],
    bars: [35, 40, 38, 45, 42, 48, 46, 52],
  },
  {
    id: 'balanced',
    label: 'Balanced',
    headlineMetric: 'Consistent growth focus',
    subMetric: 'Moderate exposure per trade',
    maxDrawdownCap: '10% max drawdown',
    months: MONTHS,
    primarySeries: [60, 63, 62, 66, 69, 68, 72, 75],
    benchmarkSeries: [58, 59, 60, 61, 61, 62, 63, 64],
    bars: [45, 55, 50, 62, 68, 60, 72, 78],
  },
  {
    id: 'growth',
    label: 'Growth',
    headlineMetric: 'Higher-reward approach',
    subMetric: 'Higher exposure per trade',
    maxDrawdownCap: '15% max drawdown',
    months: MONTHS,
    primarySeries: [58, 62, 60, 67, 65, 71, 74, 79],
    benchmarkSeries: [57, 58, 59, 60, 60, 61, 62, 63],
    bars: [50, 65, 55, 75, 62, 80, 85, 92],
  },
];

export const BRAND_PILLARS: { title: string; description: string }[] = [
  {
    title: 'Education First',
    description: 'Structured forex training from fundamentals to advanced strategy.',
  },
  {
    title: 'Risk-Managed Automation',
    description: 'Expert Advisors built with drawdown protection and clear risk rules.',
  },
  {
    title: 'Transparent Guidance',
    description: 'Honest onboarding, clear tiers and direct support at every step.',
  },
];

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Forex Basic Education',
    description:
      'Learn how the forex market works — currency pairs, charts, order types and the essentials of risk management.',
    ctaLabel: 'Start Learning',
    serviceValue: 'Forex Basic Education',
  },
  {
    number: '02',
    title: 'Advanced Training',
    description:
      'Deepen your edge with technical analysis, market structure, trade planning and trading psychology.',
    ctaLabel: 'Level Up',
    serviceValue: 'Advanced Training',
  },
  {
    number: '03',
    title: 'Automated Trading',
    description:
      'Let rule-based systems execute your strategy around the clock with disciplined, emotion-free trading.',
    ctaLabel: 'Automate Trading',
    serviceValue: 'Automated Trading',
  },
  {
    number: '04',
    title: 'EA Sales & Customization',
    description:
      'Purchase proven Expert Advisors or have one tailored to your strategy, risk profile and preferred pairs.',
    ctaLabel: 'Explore EAs',
    serviceValue: 'EA Sales',
  },
  {
    number: '05',
    title: 'Copy Trading',
    description:
      'Mirror professionally managed strategies directly in your own broker account across flexible tiers.',
    ctaLabel: 'Copy Trades',
    serviceValue: 'Copy Trading',
  },
  {
    number: '06',
    title: 'Trading Signals',
    description:
      'Receive clear entry, stop-loss and take-profit levels delivered straight to your phone.',
    ctaLabel: 'Get Signals',
    serviceValue: 'Trading Signals',
  },
];

export const WHY_CHOOSE_POINTS: { index: string; title: string; description: string }[] = [
  {
    index: '01',
    title: 'Mentorship that meets you where you are',
    description:
      'Whether you are a complete beginner or an experienced trader, our programs adapt to your level.',
  },
  {
    index: '02',
    title: 'Risk management built in',
    description:
      'Every strategy, EA and copy-trading tier is designed around capital protection first.',
  },
  {
    index: '03',
    title: 'Guided broker onboarding',
    description:
      'We walk you through registration, verification and funding so you can start with confidence.',
  },
  {
    index: '04',
    title: 'Direct, responsive support',
    description:
      'Reach us on WhatsApp, Telegram or Instagram — real people, real answers.',
  },
];

/* ------------------------------------------------------------------ */
/* Process & copy-trading tiers                                        */
/* ------------------------------------------------------------------ */

export const HOW_IT_WORKS_STEPS: { step: string; title: string; description: string }[] = [
  {
    step: '1',
    title: 'Reach Out',
    description: 'Send an inquiry or message us on WhatsApp to tell us about your goals and experience.',
  },
  {
    step: '2',
    title: 'Choose Your Path',
    description: 'Pick education, automated trading, signals or a copy-trading tier that fits your budget.',
  },
  {
    step: '3',
    title: 'Broker Setup',
    description: 'We guide you through opening, verifying and funding your trading account.',
  },
  {
    step: '4',
    title: 'Get Connected',
    description: 'Your account is linked to your chosen strategy, EA or signal service.',
  },
  {
    step: '5',
    title: 'Ongoing Support',
    description: 'Track progress in your client portal and get continued guidance from our team.',
  },
];

export const COPY_TIERS: CopyTier[] = [
  {
    name: 'Student',
    minDeposit: '$100',
    positioning: 'Entry level',
    summary: 'A low-commitment way to experience copy trading while you learn.',
  },
  {
    name: 'General',
    minDeposit: '$300',
    positioning: 'Getting started',
    summary: 'Balanced exposure for new investors building consistency.',
  },
  {
    name: 'Silver',
    minDeposit: '$1,000',
    positioning: 'Most popular',
    featured: true,
    summary: 'Our most popular tier with stronger position sizing and priority support.',
  },
  {
    name: 'Gold',
    minDeposit: '$5,000',
    positioning: 'Serious investor',
    summary: 'Enhanced allocation with dedicated onboarding and regular reviews.',
  },
  {
    name: 'Platinum',
    minDeposit: '$20,000',
    positioning: 'Premium',
    summary: 'Premium allocation with one-on-one account management.',
  },
];

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Do I need prior trading experience?',
    answer:
      'No. Our Basic Education program starts from zero, and copy trading lets you participate while you learn.',
  },
  {
    question: 'What is copy trading?',
    answer:
      'Copy trading links your broker account to a managed strategy so trades are mirrored automatically in your own account.',
  },
  {
    question: 'Do you hold my funds?',
    answer:
      'No. Your funds stay in your own verified broker account at all times. We help you set it up and connect it.',
  },
  {
    question: 'What is an Expert Advisor (EA)?',
    answer:
      'An EA is an automated trading program for MetaTrader that executes trades based on predefined rules. We sell ready-made EAs and build custom ones.',
  },
  {
    question: 'Are profits guaranteed?',
    answer:
      'No. Forex trading involves significant risk and past performance does not guarantee future results. Only invest money you can afford to lose.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Submit an inquiry through the contact form or message us on WhatsApp and our team will guide you through the next steps.',
  },
];
