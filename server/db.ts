import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'knightslead.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    telegram_handle TEXT NOT NULL DEFAULT '',
    experience_level TEXT NOT NULL DEFAULT 'Beginner',
    preferred_tier TEXT NOT NULL DEFAULT 'Student ($100)',
    broker_status TEXT NOT NULL DEFAULT 'Not Started',
    risk_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    service_interest TEXT NOT NULL,
    trading_experience TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Submitted',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL DEFAULT 'landing_newsletter',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  phone: string;
  telegram_handle: string;
  experience_level: string;
  preferred_tier: string;
  broker_status: string;
  risk_notes: string;
  created_at: string;
  updated_at: string;
}

export interface SafeUser {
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

export function toSafeUser(row: Record<string, unknown>): SafeUser {
  return {
    id: Number(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    phone: String(row.phone || ''),
    telegramHandle: String(row.telegram_handle || ''),
    experienceLevel: String(row.experience_level || 'Beginner'),
    preferredTier: String(row.preferred_tier || 'Student ($100)'),
    brokerStatus: String(row.broker_status || 'Not Started'),
    riskNotes: String(row.risk_notes || ''),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}
