import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { UnauthorizedError } from '../../common/errors.js';

export interface TokenPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

const SCRYPT_KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) {
    return false;
  }
  const derived = scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(derived, expected);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signToken(
  user: { id: string; email: string },
  secret: string,
  ttlSeconds: number,
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      iat: nowSec,
      exp: nowSec + ttlSeconds,
    } satisfies TokenPayload),
  );
  const signingInput = `${header}.${payload}`;
  const signature = createHmac('sha256', secret).update(signingInput).digest('base64url');
  return `${signingInput}.${signature}`;
}

export function verifyToken(token: string, secret: string): TokenPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new UnauthorizedError('Invalid authentication token');
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  if (!headerPart || !payloadPart || !signaturePart) {
    throw new UnauthorizedError('Invalid authentication token');
  }

  const signingInput = `${headerPart}.${payloadPart}`;
  const expectedSig = createHmac('sha256', secret).update(signingInput).digest();
  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(signaturePart, 'base64url');
  } catch {
    throw new UnauthorizedError('Invalid authentication token');
  }

  if (expectedSig.length !== actualSig.length || !timingSafeEqual(expectedSig, actualSig)) {
    throw new UnauthorizedError('Invalid authentication token');
  }

  let payload: Partial<TokenPayload>;
  try {
    payload = JSON.parse(base64UrlDecode(payloadPart)) as Partial<TokenPayload>;
  } catch {
    throw new UnauthorizedError('Invalid authentication token');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    typeof payload.sub !== 'string' ||
    typeof payload.email !== 'string' ||
    typeof payload.exp !== 'number' ||
    typeof payload.iat !== 'number'
  ) {
    throw new UnauthorizedError('Invalid authentication token payload');
  }

  if (payload.exp <= nowSec) {
    throw new UnauthorizedError('Authentication token has expired');
  }

  return payload as TokenPayload;
}
