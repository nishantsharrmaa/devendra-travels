import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { hasValidOrigin } from '@/lib/csrf';
import { getSessionDurationSeconds, SESSION_COOKIE, signSession } from '@/lib/session';

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72).refine((value) => new TextEncoder().encode(value).length <= 72),
});

const attempts = new Map<string, number[]>();
const maxAttempts = 5;
const windowMs = 15 * 60 * 1000;

function getClientKey(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recentAttempts = (attempts.get(key) ?? []).filter((time) => now - time < windowMs);
  attempts.set(key, recentAttempts);
  return recentAttempts.length >= maxAttempts;
}

function recordFailedAttempt(key: string): void {
  attempts.set(key, [...(attempts.get(key) ?? []), Date.now()]);
}

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return NextResponse.json({ success: false, error: 'Too many login attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
  }

  await dbConnect();
  const user = await User.findOne({ email: parsed.data.email, active: true })
    .select('+passwordHash');
  const passwordMatches = user
    ? await bcrypt.compare(parsed.data.password, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    recordFailedAttempt(clientKey);
    return NextResponse.json({ success: false, error: 'Invalid email or password.' }, { status: 401 });
  }

  attempts.delete(clientKey);
  const token = await signSession({ userId: user.id, role: user.role, name: user.name });
  const response = NextResponse.json({ success: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: getSessionDurationSeconds(),
  });
  return response;
}
