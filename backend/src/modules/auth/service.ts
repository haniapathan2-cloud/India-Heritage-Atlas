import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import type { UserPublic } from '../../common/domain.js';
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from '../../common/errors.js';
import { hashPassword, signToken, verifyPassword } from './crypto.js';

interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

export interface AuthResult {
  user: UserPublic;
  token: string;
  expiresIn: number;
}

export interface AuthServiceOptions {
  db: DatabaseSync;
  authSecret: string;
  tokenTtlSeconds: number;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toPublicUser(row: Pick<UserRow, 'id' | 'email' | 'name' | 'created_at'>): UserPublic {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  };
}

export function createAuthService(options: AuthServiceOptions) {
  const { db, authSecret, tokenTtlSeconds } = options;

  function register(input: { email?: unknown; password?: unknown; name?: unknown }): AuthResult {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const name = typeof input.name === 'string' ? input.name.trim() : '';

    if (!EMAIL_PATTERN.test(email)) {
      throw new BadRequestError('A valid email address is required');
    }
    if (name.length < 2 || name.length > 80) {
      throw new BadRequestError('Name must be between 2 and 80 characters');
    }
    if (password.length < 8 || password.length > 128) {
      throw new BadRequestError('Password must be between 8 and 128 characters');
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as
      | { id: string }
      | undefined;
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const userId = randomUUID();
    const workspaceId = `user_${userId}`;
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.exec('BEGIN IMMEDIATE;');
    try {
      db.prepare(
        'INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)',
      ).run(userId, email, name, passwordHash, now);

      db.prepare(`
        INSERT INTO workspaces (id, user_id, theme, lang, travelers, planner_tier, saved_stay_id, created_at, updated_at)
        VALUES (?, ?, 'light', 'en', 4, 'Mid-Range', NULL, ?, ?)
      `).run(workspaceId, userId, now, now);

      db.exec('COMMIT;');
    } catch (error) {
      try {
        db.exec('ROLLBACK;');
      } catch {
        // Ignore rollback failure.
      }
      throw error;
    }

    const user: UserPublic = { id: userId, email, name, createdAt: now };
    const token = signToken({ id: userId, email }, authSecret, tokenTtlSeconds);
    return { user, token, expiresIn: tokenTtlSeconds };
  }

  function login(input: { email?: unknown; password?: unknown }): AuthResult {
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new BadRequestError('Email and password are required');
    }

    const row = db
      .prepare('SELECT id, email, name, password_hash, created_at FROM users WHERE email = ?')
      .get(email) as UserRow | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const user = toPublicUser(row);
    const token = signToken({ id: row.id, email: row.email }, authSecret, tokenTtlSeconds);
    return { user, token, expiresIn: tokenTtlSeconds };
  }

  function getUserById(userId: string): UserPublic {
    const row = db
      .prepare('SELECT id, email, name, created_at FROM users WHERE id = ?')
      .get(userId) as Omit<UserRow, 'password_hash'> | undefined;
    if (!row) {
      throw new UnauthorizedError('Account not found');
    }
    return toPublicUser(row);
  }

  return { register, login, getUserById };
}
