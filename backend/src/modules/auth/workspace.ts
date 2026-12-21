import type { DatabaseSync } from 'node:sqlite';
import type { Request } from 'express';
import { BadRequestError, UnauthorizedError } from '../../common/errors.js';
import { seedDefaultWorkspace } from '../../database/seed.js';
import { verifyToken, type TokenPayload } from './crypto.js';

const WORKSPACE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export function extractBearerToken(req: Request): string | null {
  const header = req.header('authorization');
  if (!header) {
    return null;
  }
  const [scheme, token] = header.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
    throw new UnauthorizedError('Malformed Authorization header; expected Bearer <token>');
  }
  return token;
}

export function requireAuthPayload(req: Request, authSecret: string): TokenPayload {
  const token = extractBearerToken(req);
  if (!token) {
    throw new UnauthorizedError('Authentication token is required');
  }
  return verifyToken(token, authSecret);
}

export function resolveWorkspaceId(
  db: DatabaseSync,
  req: Request,
  authSecret: string,
): { workspaceId: string; userId: string | null } {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyToken(token, authSecret);
    const row = db
      .prepare('SELECT id FROM workspaces WHERE user_id = ?')
      .get(payload.sub) as { id: string } | undefined;
    if (!row) {
      throw new UnauthorizedError('User workspace not found');
    }
    return { workspaceId: row.id, userId: payload.sub };
  }

  const rawWorkspace = req.header('x-workspace-id')?.trim();
  const workspaceId = rawWorkspace || 'default';
  if (!WORKSPACE_ID_PATTERN.test(workspaceId)) {
    throw new BadRequestError(
      'X-Workspace-Id must be 1-64 characters containing only letters, numbers, hyphens, or underscores',
    );
  }

  seedDefaultWorkspace(db, workspaceId);
  return { workspaceId, userId: null };
}
