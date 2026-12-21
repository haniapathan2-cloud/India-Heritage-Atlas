import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { ConfigError } from '../common/errors.js';
import type { LogLevel, NodeEnv } from '../common/types.js';

export interface AppConfig {
  nodeEnv: NodeEnv;
  host: string;
  port: number;
  apiPrefix: string;
  databaseUrl: string;
  logLevel: LogLevel;
  corsOrigins: string[];
  shutdownTimeoutMs: number;
  authSecret: string;
  authTokenTtlSeconds: number;
  geminiApiKey?: string;
  geminiModel: string;
}

const VALID_NODE_ENVS: readonly NodeEnv[] = ['development', 'test', 'production'];
const VALID_LOG_LEVELS: readonly LogLevel[] = ['debug', 'info', 'warn', 'error', 'silent'];
const DEV_AUTH_SECRET = 'dev-only-india-heritage-atlas-secret-key';

function normalizeApiPrefix(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '/api/v1';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const withoutTrailing = withLeading.replace(/\/+$/, '');
  return withoutTrailing || '/';
}

function parsePositiveInt(
  raw: string | undefined,
  fallback: number,
  field: string,
  errors: string[],
  max?: number,
): number {
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  if (!/^\d+$/.test(raw.trim())) {
    errors.push(`${field} must be a positive integer (received "${raw}")`);
    return fallback;
  }
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || (max !== undefined && parsed > max)) {
    const range = max !== undefined ? `between 1 and ${max}` : 'greater than 0';
    errors.push(`${field} must be ${range} (received "${raw}")`);
    return fallback;
  }
  return parsed;
}

function parseCorsOrigins(raw: string | undefined, nodeEnv: NodeEnv): string[] {
  if (raw === undefined) {
    return nodeEnv === 'development' ? ['http://localhost:3000'] : [];
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return [];
  }
  return trimmed
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function loadEnvFile(envFilePath = path.resolve(process.cwd(), '.env')): void {
  if (fs.existsSync(envFilePath)) {
    dotenv.config({ path: envFilePath, quiet: true });
  }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const errors: string[] = [];

  const rawNodeEnv = (env.NODE_ENV ?? 'development').trim();
  if (!VALID_NODE_ENVS.includes(rawNodeEnv as NodeEnv)) {
    errors.push(`NODE_ENV must be one of ${VALID_NODE_ENVS.join(', ')} (received "${rawNodeEnv}")`);
  }
  const nodeEnv = VALID_NODE_ENVS.includes(rawNodeEnv as NodeEnv)
    ? (rawNodeEnv as NodeEnv)
    : 'development';

  const rawLogLevel = (env.LOG_LEVEL ?? (nodeEnv === 'test' ? 'silent' : 'info')).trim();
  if (!VALID_LOG_LEVELS.includes(rawLogLevel as LogLevel)) {
    errors.push(
      `LOG_LEVEL must be one of ${VALID_LOG_LEVELS.join(', ')} (received "${rawLogLevel}")`,
    );
  }
  const logLevel = VALID_LOG_LEVELS.includes(rawLogLevel as LogLevel)
    ? (rawLogLevel as LogLevel)
    : 'info';

  const host = (env.HOST ?? '127.0.0.1').trim();
  if (!host) {
    errors.push('HOST must not be empty');
  }

  const port = parsePositiveInt(env.PORT, 4000, 'PORT', errors, 65535);
  const shutdownTimeoutMs = parsePositiveInt(
    env.SHUTDOWN_TIMEOUT_MS,
    10000,
    'SHUTDOWN_TIMEOUT_MS',
    errors,
  );
  const authTokenTtlSeconds = parsePositiveInt(
    env.AUTH_TOKEN_TTL_SECONDS,
    604800,
    'AUTH_TOKEN_TTL_SECONDS',
    errors,
  );

  const rawDatabaseUrl = env.DATABASE_URL?.trim();
  let databaseUrl: string;
  if (rawDatabaseUrl) {
    databaseUrl = rawDatabaseUrl;
  } else if (nodeEnv === 'production') {
    errors.push('DATABASE_URL is required when NODE_ENV=production');
    databaseUrl = '';
  } else if (nodeEnv === 'test') {
    databaseUrl = ':memory:';
  } else {
    databaseUrl = './data/atlas.sqlite';
  }

  if (nodeEnv === 'production' && databaseUrl === ':memory:') {
    errors.push('DATABASE_URL must be a persistent path when NODE_ENV=production');
  }

  const rawAuthSecret = env.AUTH_SECRET?.trim();
  let authSecret = rawAuthSecret || '';
  if (!authSecret) {
    if (nodeEnv === 'production') {
      errors.push('AUTH_SECRET is required when NODE_ENV=production');
    } else {
      authSecret = DEV_AUTH_SECRET;
    }
  } else if (authSecret.length < 16) {
    errors.push('AUTH_SECRET must be at least 16 characters long');
  }

  const apiPrefix = normalizeApiPrefix(env.API_PREFIX ?? '/api/v1');
  if (apiPrefix === '/') {
    errors.push('API_PREFIX must specify a non-root prefix (e.g. /api/v1)');
  }

  const geminiApiKey = env.GEMINI_API_KEY?.trim() || undefined;
  const geminiModel = env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';

  if (errors.length > 0) {
    throw new ConfigError(`Invalid backend configuration:\n- ${errors.join('\n- ')}`, errors);
  }

  return {
    nodeEnv,
    host,
    port,
    apiPrefix,
    databaseUrl,
    logLevel,
    corsOrigins: parseCorsOrigins(env.CORS_ORIGIN, nodeEnv),
    shutdownTimeoutMs,
    authSecret,
    authTokenTtlSeconds,
    geminiApiKey,
    geminiModel,
  };
}
