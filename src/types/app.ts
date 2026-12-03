export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  telegramHandle: string;
  experienceLevel: string;
  preferredTier: string;
  brokerStatus: string;
  riskNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryRecord {
  id: number;
  fullName: string;
  phone: string;
  serviceInterest: string;
  tradingExperience: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  ctaLabel: string;
  serviceValue: string;
}

export interface CopyTier {
  name: string;
  minDeposit: string;
  positioning: string;
  featured?: boolean;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SERVICE_CHOICES = [
  'Forex Basic Education',
  'Advanced Training',
  'Automated Trading',
  'EA Sales',
  'EA Customization',
  'Copy Trading',
  'Trading Signals',
  'Broker Onboarding',
  'Not sure yet',
] as const;

export const EXPERIENCE_CHOICES = [
  'Beginner',
  'Some experience',
  'Experienced trader',
  'Investor / copy-trading client',
] as const;

export const TIER_CHOICES = [
  'Student ($100)',
  'General ($300)',
  'Silver ($1,000)',
  'Gold ($5,000)',
  'Platinum ($20,000)',
  'Education / EA Only',
] as const;

export const BROKER_STATUS_CHOICES = [
  'Not Started',
  'Registration in Progress',
  'Verified & Funded',
  'Connected to Strategy',
] as const;

export const INQUIRY_STATUS_CHOICES = [
  'Submitted',
  'Contacted',
  'Onboarding',
  'Completed',
  'Archived',
] as const;

export interface AdminInquiryRecord extends InquiryRecord {
  userId: number | null;
  accountEmail: string | null;
}

export interface NewsletterSubscriberRecord {
  id: number;
  email: string;
  source: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalInquiries: number;
  pendingInquiries: number;
  totalSubscribers: number;
}

export interface AdminStatusResponse {
  isSetupRequired: boolean;
  configuredViaEnv: boolean;
}

export const CONTACT_DETAILS = {
  whatsappDisplay: '+2348034240221',
  whatsappLocalDisplay: '08034240221',
  whatsappDigits: '2348034240221',
  instagramHandle: '@Forexladyboss',
  instagramUrl: 'https://instagram.com/Forexladyboss',
  telegramUrl: 'https://t.me/knightleadsbot',
  telegramLabel: '@knightleadsbot',
  websiteDisplay: 'knightsleadmarket.com',
  websiteUrl: 'https://knightsleadmarket.com',
} as const;
