import { NextRequest } from 'next/server';

export function hasValidOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) {
    return false;
  }

  try {
    const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    const expectedOrigin = new URL(
      process.env.NODE_ENV === 'production' && configuredOrigin
        ? configuredOrigin
        : request.nextUrl.origin
    ).origin;
    return new URL(origin).origin === expectedOrigin;
  } catch {
    return false;
  }
}
