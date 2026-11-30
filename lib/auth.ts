import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import type { UserRole } from '@/models/User';
import { SESSION_COOKIE, verifySession } from '@/lib/session';
import type { SessionUser } from '@/lib/session';

export { SESSION_COOKIE } from '@/lib/session';
export type { SessionUser } from '@/lib/session';

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const session = await verifySession(token);
  if (!session) {
    return null;
  }

  await dbConnect();
  const user = await User.findOne({
    _id: session.userId,
    active: true,
  }).select('name role');

  if (!user || user.role !== session.role) {
    return null;
  }
  return { userId: user.id, role: user.role, name: user.name };
}

export class AuthorizationError extends Error {
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export async function requireRole(role: UserRole = 'editor'): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthorizationError(401, 'Authentication required.');
  }
  if (role === 'admin' && user.role !== 'admin') {
    throw new AuthorizationError(403, 'Administrator access required.');
  }
  return user;
}
