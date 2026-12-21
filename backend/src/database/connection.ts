import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DatabaseError } from '../common/errors.js';
import type { Logger } from '../common/logger.js';

export interface DatabasePingResult {
  ok: boolean;
  latencyMs: number;
}

export interface DatabaseClient {
  readonly url: string;
  connect: () => void;
  close: () => void;
  isConnected: () => boolean;
  getDb: () => DatabaseSync;
  ping: () => DatabasePingResult;
}

function resolveDatabasePath(url: string): string {
  if (url === ':memory:') {
    return url;
  }
  if (url.startsWith('file:')) {
    return url.slice('file:'.length);
  }
  return path.resolve(process.cwd(), url);
}

export function createDatabaseConnection(url: string, logger: Logger): DatabaseClient {
  const dbLogger = logger.child({ component: 'database' });
  let db: DatabaseSync | null = null;

  function connect(): void {
    if (db) {
      return;
    }

    const resolvedPath = resolveDatabasePath(url);
    try {
      if (resolvedPath !== ':memory:') {
        fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
      }

      const instance = new DatabaseSync(resolvedPath);
      instance.exec('PRAGMA foreign_keys = ON;');
      instance.exec('PRAGMA busy_timeout = 5000;');
      if (resolvedPath !== ':memory:') {
        instance.exec('PRAGMA journal_mode = WAL;');
      }

      // Verify connection immediately before marking ready.
      instance.prepare('SELECT 1 AS ok').get();
      db = instance;

      dbLogger.info('Database connection established', {
        engine: 'sqlite',
        location: resolvedPath === ':memory:' ? ':memory:' : url,
      });
    } catch (error) {
      dbLogger.error('Failed to connect to database', { err: error, location: url });
      throw new DatabaseError('Failed to connect to database', undefined, error);
    }
  }

  function close(): void {
    if (!db) {
      return;
    }
    try {
      db.close();
      dbLogger.info('Database connection closed');
    } catch (error) {
      dbLogger.error('Error closing database connection', { err: error });
    } finally {
      db = null;
    }
  }

  function isConnected(): boolean {
    return db !== null;
  }

  function getDb(): DatabaseSync {
    if (!db) {
      throw new DatabaseError('Database connection is not initialized');
    }
    return db;
  }

  function ping(): DatabasePingResult {
    const start = performance.now();
    try {
      const row = getDb().prepare('SELECT 1 AS ok').get() as { ok?: number } | undefined;
      return {
        ok: row?.ok === 1,
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
      };
    } catch (error) {
      if (error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError('Database readiness check failed', undefined, error);
    }
  }

  return {
    url,
    connect,
    close,
    isConnected,
    getDb,
    ping,
  };
}
