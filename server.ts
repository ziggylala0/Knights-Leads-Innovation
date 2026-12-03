import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { db, toSafeUser, type SafeUser } from './server/db.ts';

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const ALLOWED_SERVICES = new Set([
  'Forex Basic Education',
  'Advanced Training',
  'Automated Trading',
  'EA Sales',
  'EA Customization',
  'Copy Trading',
  'Trading Signals',
  'Broker Onboarding',
  'Not sure yet',
]);

const ALLOWED_EXPERIENCE = new Set([
  'Beginner',
  'Some experience',
  'Experienced trader',
  'Investor / copy-trading client',
]);

const ALLOWED_TIERS = new Set([
  'Student ($100)',
  'General ($300)',
  'Silver ($1,000)',
  'Gold ($5,000)',
  'Platinum ($20,000)',
  'Education / EA Only',
]);

const ALLOWED_BROKER_STATUS = new Set([
  'Not Started',
  'Registration in Progress',
  'Verified & Funded',
  'Connected to Strategy',
]);

const ALLOWED_INQUIRY_STATUS = new Set([
  'Submitted',
  'Contacted',
  'Onboarding',
  'Completed',
  'Archived',
]);

interface AuthenticatedRequest extends Request {
  authUser?: SafeUser;
  authSessionId?: string;
}

interface AdminRequest extends Request {
  adminSessionId?: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxAttempts: number, windowMs: number, message: string) {
  const buckets = new Map<string, RateLimitEntry>();
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    if (buckets.size > 5000) {
      for (const [entryKey, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(entryKey);
      }
    }
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (existing.count >= maxAttempts) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }
    existing.count += 1;
    next();
  };
}

const authRateLimiter = createRateLimiter(
  15,
  15 * 60 * 1000,
  'Too many authentication attempts. Please wait a few minutes and try again.'
);
const adminRateLimiter = createRateLimiter(
  10,
  15 * 60 * 1000,
  'Too many admin access attempts. Please wait 15 minutes before retrying.'
);
const inquiryRateLimiter = createRateLimiter(
  25,
  15 * 60 * 1000,
  'Too many requests sent recently. Please try again shortly.'
);

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHex, 'hex');
  if (derivedBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}

function timingSafeSecretEqual(candidate: string, expected: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function signToken(sessionId: string, userId: number, role: 'user' | 'admin' = 'user'): string {
  const payload = Buffer.from(JSON.stringify({ sid: sessionId, uid: userId, role })).toString(
    'base64url'
  );
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyTokenSignature(
  token: string,
  expectedRole: 'user' | 'admin'
): { sid: string; uid: number } | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sid?: unknown;
      uid?: unknown;
      role?: unknown;
    };
    const tokenRole = parsed.role === 'admin' ? 'admin' : 'user';
    if (
      tokenRole === expectedRole &&
      typeof parsed.sid === 'string' &&
      typeof parsed.uid === 'number'
    ) {
      return { sid: parsed.sid, uid: parsed.uid };
    }
    return null;
  } catch {
    return null;
  }
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function pruneExpiredSessions(): void {
  const nowIso = new Date().toISOString();
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso);
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowIso);
}

function issueSession(userId: number): string {
  const sessionId = crypto.randomUUID();
  const token = signToken(sessionId, userId, 'user');
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare('INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)').run(
    sessionId,
    userId,
    tokenHash,
    expiresAt
  );
  return token;
}

function issueAdminSession(): string {
  const sessionId = crypto.randomUUID();
  const token = signToken(sessionId, 0, 'admin');
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_MS).toISOString();
  db.prepare('INSERT INTO admin_sessions (id, token_hash, expires_at) VALUES (?, ?, ?)').run(
    sessionId,
    tokenHash,
    expiresAt
  );
  return token;
}

function resolveAuthenticatedUser(
  authHeader: string | undefined
): { user: SafeUser; sessionId: string } | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const decoded = verifyTokenSignature(token, 'user');
  if (!decoded) return null;

  const tokenHash = sha256(token);
  const session = db
    .prepare('SELECT id, user_id, expires_at FROM sessions WHERE id = ? AND token_hash = ?')
    .get(decoded.sid, tokenHash);

  if (!session) return null;
  if (new Date(String(session.expires_at)).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(String(session.id));
    return null;
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(session.user_id));
  if (!userRow) return null;

  return {
    user: toSafeUser(userRow),
    sessionId: String(session.id),
  };
}

function resolveAdminSession(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const decoded = verifyTokenSignature(token, 'admin');
  if (!decoded) return null;

  const tokenHash = sha256(token);
  const session = db
    .prepare('SELECT id, expires_at FROM admin_sessions WHERE id = ? AND token_hash = ?')
    .get(decoded.sid, tokenHash);

  if (!session) return null;
  if (new Date(String(session.expires_at)).getTime() <= Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(String(session.id));
    return null;
  }

  return String(session.id);
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const resolved = resolveAuthenticatedUser(req.headers.authorization);
  if (!resolved) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.authUser = resolved.user;
  req.authSessionId = resolved.sessionId;
  next();
}

function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): void {
  const sessionId = resolveAdminSession(req.headers.authorization);
  if (!sessionId) {
    res.status(401).json({ error: 'Admin authorization required.' });
    return;
  }
  req.adminSessionId = sessionId;
  next();
}

function getAdminAuthState(): {
  configuredViaEnv: boolean;
  envPasscode: string;
  storedHash: string | null;
  isSetupRequired: boolean;
} {
  const envPasscode = (process.env.ADMIN_ACCESS_CODE || '').trim();
  if (envPasscode.length > 0) {
    return {
      configuredViaEnv: true,
      envPasscode,
      storedHash: null,
      isSetupRequired: false,
    };
  }

  const row = db
    .prepare("SELECT value FROM admin_settings WHERE key = 'admin_passcode_hash'")
    .get() as { value?: unknown } | undefined;
  const storedHash = typeof row?.value === 'string' && row.value.length > 0 ? row.value : null;
  return {
    configuredViaEnv: false,
    envPasscode: '',
    storedHash,
    isSetupRequired: !storedHash,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  pruneExpiredSessions();
  const cleanupInterval = setInterval(pruneExpiredSessions, 1000 * 60 * 60);
  cleanupInterval.unref();

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/auth/register', authRateLimiter, (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const fullName = sanitizeText(req.body?.fullName, 100);
    const phone = sanitizeText(req.body?.phone, 40);
    const experienceRaw = sanitizeText(req.body?.experienceLevel, 60);
    const experienceLevel = ALLOWED_EXPERIENCE.has(experienceRaw) ? experienceRaw : 'Beginner';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare(
        `INSERT INTO users (email, password_hash, full_name, phone, experience_level)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(email, passwordHash, fullName, phone, experienceLevel);

    const userId = Number(result.lastInsertRowid);
    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!userRow) {
      res.status(500).json({ error: 'Could not create user profile.' });
      return;
    }

    const token = issueSession(userId);
    res.status(201).json({
      token,
      user: toSafeUser(userRow),
    });
  });

  app.post('/api/auth/login', authRateLimiter, (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!userRow || !verifyPassword(password, String(userRow.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const userId = Number(userRow.id);
    const token = issueSession(userId);
    res.json({
      token,
      user: toSafeUser(userRow),
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
    if (req.authSessionId) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(req.authSessionId);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  app.patch('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const fullName = sanitizeText(req.body?.fullName, 100);
    const phone = sanitizeText(req.body?.phone, 40);
    const telegramHandle = sanitizeText(req.body?.telegramHandle, 64);
    const experienceLevel = sanitizeText(req.body?.experienceLevel, 60);
    const preferredTier = sanitizeText(req.body?.preferredTier, 60);
    const brokerStatus = sanitizeText(req.body?.brokerStatus, 60);
    const riskNotes = sanitizeText(req.body?.riskNotes, 500);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }

    const nextExperience = ALLOWED_EXPERIENCE.has(experienceLevel)
      ? experienceLevel
      : user.experienceLevel;
    const nextTier = ALLOWED_TIERS.has(preferredTier) ? preferredTier : user.preferredTier;
    const nextBrokerStatus = ALLOWED_BROKER_STATUS.has(brokerStatus)
      ? brokerStatus
      : user.brokerStatus;

    db.prepare(
      `UPDATE users
       SET full_name = ?,
           phone = ?,
           telegram_handle = ?,
           experience_level = ?,
           preferred_tier = ?,
           broker_status = ?,
           risk_notes = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      fullName,
      phone,
      telegramHandle,
      nextExperience,
      nextTier,
      nextBrokerStatus,
      riskNotes,
      user.id
    );

    const updatedRow = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    res.json({ user: updatedRow ? toSafeUser(updatedRow) : user });
  });

  app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.authUser!.id);
    if (!userRow || !verifyPassword(currentPassword, String(userRow.password_hash))) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const newHash = hashPassword(newPassword);
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      newHash,
      req.authUser!.id
    );
    if (req.authSessionId) {
      db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').run(
        req.authUser!.id,
        req.authSessionId
      );
    }

    res.json({ ok: true });
  });

  app.post('/api/inquiries', inquiryRateLimiter, (req, res) => {
    const resolved = resolveAuthenticatedUser(req.headers.authorization);
    const fullName = sanitizeText(req.body?.fullName, 100);
    const phone = sanitizeText(req.body?.phone, 40);
    const serviceInterest = sanitizeText(req.body?.serviceInterest, 60);
    const tradingExperience = sanitizeText(req.body?.tradingExperience, 60);
    const message = sanitizeText(req.body?.message, 1000);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (phone.length < 6) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }
    if (!ALLOWED_SERVICES.has(serviceInterest)) {
      res.status(400).json({ error: 'Please select a valid service interest.' });
      return;
    }
    if (!ALLOWED_EXPERIENCE.has(tradingExperience)) {
      res.status(400).json({ error: 'Please select your trading experience.' });
      return;
    }

    const result = db
      .prepare(
        `INSERT INTO inquiries (user_id, full_name, phone, service_interest, trading_experience, message)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        resolved ? resolved.user.id : null,
        fullName,
        phone,
        serviceInterest,
        tradingExperience,
        message
      );

    const row = db
      .prepare('SELECT * FROM inquiries WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    res.status(201).json({
      inquiry: row
        ? {
            id: Number(row.id),
            fullName: String(row.full_name),
            phone: String(row.phone),
            serviceInterest: String(row.service_interest),
            tradingExperience: String(row.trading_experience),
            message: String(row.message),
            status: String(row.status),
            createdAt: String(row.created_at),
          }
        : null,
    });
  });

  app.get('/api/inquiries', requireAuth, (req: AuthenticatedRequest, res) => {
    const rows = db
      .prepare(
        `SELECT id, full_name, phone, service_interest, trading_experience, message, status, created_at
         FROM inquiries
         WHERE user_id = ?
         ORDER BY id DESC`
      )
      .all(req.authUser!.id);

    res.json({
      inquiries: rows.map((row) => ({
        id: Number(row.id),
        fullName: String(row.full_name),
        phone: String(row.phone),
        serviceInterest: String(row.service_interest),
        tradingExperience: String(row.trading_experience),
        message: String(row.message),
        status: String(row.status),
        createdAt: String(row.created_at),
      })),
    });
  });

  app.delete('/api/inquiries/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const inquiryId = Number(req.params.id);
    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }

    const result = db
      .prepare('DELETE FROM inquiries WHERE id = ? AND user_id = ?')
      .run(inquiryId, req.authUser!.id);

    if (Number(result.changes) === 0) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    res.json({ ok: true });
  });

  app.post('/api/newsletter', inquiryRateLimiter, (req, res) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const source = sanitizeText(req.body?.source, 40) || 'landing_newsletter';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const result = db
      .prepare('INSERT OR IGNORE INTO newsletter_subscribers (email, source) VALUES (?, ?)')
      .run(email, source);

    const alreadySubscribed = Number(result.changes) === 0;
    res.status(alreadySubscribed ? 200 : 201).json({
      subscribed: true,
      alreadySubscribed,
      email,
    });
  });

  // --- Admin Backend Console Endpoints ---
  app.get('/api/admin/status', (_req, res) => {
    const state = getAdminAuthState();
    res.json({
      isSetupRequired: state.isSetupRequired,
      configuredViaEnv: state.configuredViaEnv,
    });
  });

  app.post('/api/admin/setup', adminRateLimiter, (req, res) => {
    const state = getAdminAuthState();
    if (state.configuredViaEnv || !state.isSetupRequired) {
      res.status(409).json({
        error: 'Backend admin passcode has already been configured.',
      });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (passcode.length < 10 || passcode.length > 128) {
      res.status(400).json({
        error: 'Admin passcode must be between 10 and 128 characters.',
      });
      return;
    }

    const passcodeHash = hashPassword(passcode);
    const result = db
      .prepare(
        "INSERT OR IGNORE INTO admin_settings (key, value, updated_at) VALUES ('admin_passcode_hash', ?, datetime('now'))"
      )
      .run(passcodeHash);

    if (Number(result.changes) === 0) {
      res.status(409).json({
        error: 'Backend admin passcode has already been claimed.',
      });
      return;
    }

    const token = issueAdminSession();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', adminRateLimiter, (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!passcode) {
      res.status(400).json({ error: 'Admin passcode is required.' });
      return;
    }

    const state = getAdminAuthState();
    if (state.isSetupRequired) {
      res.status(403).json({ error: 'Complete initial admin setup first.' });
      return;
    }

    const authorized = state.configuredViaEnv
      ? timingSafeSecretEqual(passcode, state.envPasscode)
      : state.storedHash
        ? verifyPassword(passcode, state.storedHash)
        : false;

    if (!authorized) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = issueAdminSession();
    res.json({ token });
  });

  app.post('/api/admin/logout', requireAdmin, (req: AdminRequest, res) => {
    if (req.adminSessionId) {
      db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(req.adminSessionId);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const userRows = db
      .prepare('SELECT * FROM users ORDER BY id DESC')
      .all() as Record<string, unknown>[];

    const inquiryRows = db
      .prepare(
        `SELECT i.id, i.user_id, i.full_name, i.phone, i.service_interest,
                i.trading_experience, i.message, i.status, i.created_at,
                u.email AS account_email
         FROM inquiries i
         LEFT JOIN users u ON u.id = i.user_id
         ORDER BY i.id DESC`
      )
      .all() as Record<string, unknown>[];

    const inquiries = inquiryRows.map((row) => ({
      id: Number(row.id),
      userId: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
      accountEmail: row.account_email ? String(row.account_email) : null,
      fullName: String(row.full_name),
      phone: String(row.phone),
      serviceInterest: String(row.service_interest),
      tradingExperience: String(row.trading_experience),
      message: String(row.message || ''),
      status: String(row.status),
      createdAt: String(row.created_at),
    }));

    const subscriberRows = db
      .prepare('SELECT id, email, source, created_at FROM newsletter_subscribers ORDER BY id DESC')
      .all() as Record<string, unknown>[];

    const newsletterSubscribers = subscriberRows.map((row) => ({
      id: Number(row.id),
      email: String(row.email),
      source: String(row.source || 'landing_newsletter'),
      createdAt: String(row.created_at),
    }));

    const pendingInquiries = inquiries.filter(
      (inq) => inq.status === 'Submitted' || inq.status === 'Contacted' || inq.status === 'Onboarding'
    ).length;

    res.json({
      stats: {
        totalUsers: userRows.length,
        totalInquiries: inquiries.length,
        pendingInquiries,
        totalSubscribers: newsletterSubscribers.length,
      },
      users: userRows.map((row) => toSafeUser(row)),
      inquiries,
      newsletterSubscribers,
    });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const inquiryId = Number(req.params.id);
    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }

    const status = sanitizeText(req.body?.status, 40);
    if (!ALLOWED_INQUIRY_STATUS.has(status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }

    const result = db
      .prepare('UPDATE inquiries SET status = ? WHERE id = ?')
      .run(status, inquiryId);

    if (Number(result.changes) === 0) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    res.json({ ok: true, status });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const inquiryId = Number(req.params.id);
    if (!Number.isInteger(inquiryId) || inquiryId <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }

    const result = db.prepare('DELETE FROM inquiries WHERE id = ?').run(inquiryId);
    if (Number(result.changes) === 0) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }

    res.json({ ok: true });
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }

    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!existing) {
      res.status(404).json({ error: 'Client account not found.' });
      return;
    }

    const nextTierRaw = sanitizeText(req.body?.preferredTier, 60);
    const nextBrokerRaw = sanitizeText(req.body?.brokerStatus, 60);

    const nextTier = ALLOWED_TIERS.has(nextTierRaw)
      ? nextTierRaw
      : String(existing.preferred_tier || 'Student ($100)');
    const nextBrokerStatus = ALLOWED_BROKER_STATUS.has(nextBrokerRaw)
      ? nextBrokerRaw
      : String(existing.broker_status || 'Not Started');

    db.prepare(
      "UPDATE users SET preferred_tier = ?, broker_status = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(nextTier, nextBrokerStatus, userId);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.json({ user: updated ? toSafeUser(updated) : null });
  });

  app.delete('/api/admin/newsletter/:id', requireAdmin, (req, res) => {
    const subscriberId = Number(req.params.id);
    if (!Number.isInteger(subscriberId) || subscriberId <= 0) {
      res.status(400).json({ error: 'Invalid subscriber ID.' });
      return;
    }

    const result = db.prepare('DELETE FROM newsletter_subscribers WHERE id = ?').run(subscriberId);
    if (Number(result.changes) === 0) {
      res.status(404).json({ error: 'Subscriber not found.' });
      return;
    }

    res.json({ ok: true });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distDir));
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Knights Lead Innovation server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
