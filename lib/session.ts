import { SignJWT } from 'jose/jwt/sign';
import { jwtVerify } from 'jose/jwt/verify';
import type { UserRole } from '@/models/User';

export const SESSION_COOKIE = 'admin_session';
const sessionDurationSeconds = 60 * 60 * 24 * 7;

export interface SessionUser {
  userId: string;
  role: UserRole;
  name: string;
}

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set to a random string of at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.userId)
    .setIssuedAt()
    .setExpirationTime(`${sessionDurationSeconds}s`)
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.sub !== 'string' ||
      (payload.role !== 'admin' && payload.role !== 'editor') ||
      typeof payload.name !== 'string'
    ) {
      return null;
    }
    return { userId: payload.sub, role: payload.role, name: payload.name };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('AUTH_SECRET')) {
      throw error;
    }
    return null;
  }
}

export function getSessionDurationSeconds(): number {
  return sessionDurationSeconds;
}
