import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { db, pruneExpiredSessions } from './db.ts';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  preferredLanguage: 'en' | 'kn' | 'hi' | 'auto';
  createdAt: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  sessionToken?: string;
}

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function createSession(userId: string): string {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DURATION_MS);
  db.prepare(
    `INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`
  ).run(token, userId, now.toISOString(), expires.toISOString());
  return token;
}

export function deleteSession(token: string): void {
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    return token.length >= 32 ? token : null;
  }
  return null;
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }

  const now = new Date().toISOString();
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.preferred_language, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: string;
        name: string;
        email: string;
        preferred_language: 'en' | 'kn' | 'hi' | 'auto';
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row || row.expires_at < now) {
    if (row) {
      deleteSession(token);
    }
    res.status(401).json({ error: 'Your session has expired. Please log in again.' });
    return;
  }

  req.user = {
    id: row.id,
    name: row.name,
    email: row.email,
    preferredLanguage: row.preferred_language,
    createdAt: row.created_at,
  };
  req.sessionToken = token;
  next();
}
