import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';

const createUserSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().email().max(254),
  password: z.string().min(12).max(72).refine((value) => new TextEncoder().encode(value).length <= 72),
});

export async function GET() {
  try {
    await requireRole('admin');
    await dbConnect();
    const users = await User.find({}).select('name email role active createdAt').sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, users });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Unable to list dashboard users:', error);
    return NextResponse.json({ success: false, error: 'Unable to load team members.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    await requireRole('admin');
    const parsed = createUserSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Enter a name, valid email, and password with at least 12 characters.' }, { status: 400 });
    }
    await dbConnect();
    const email = parsed.data.email.toLowerCase();
    if (await User.exists({ email })) {
      return NextResponse.json({ success: false, error: 'A team member with that email already exists.' }, { status: 409 });
    }
    const user = await User.create({
      name: parsed.data.name,
      email,
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      role: 'editor',
      active: true,
    });
    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Unable to create dashboard user:', error);
    return NextResponse.json({ success: false, error: 'Unable to create team member.' }, { status: 500 });
  }
}
