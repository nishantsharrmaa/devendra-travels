import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';

interface RouteContext {
  params: { id: string };
}

const userActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('active'), active: z.boolean() }),
  z.object({ action: z.literal('reset-password'), password: z.string().min(12).max(72).refine((value) => new TextEncoder().encode(value).length <= 72) }),
]);

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const admin = await requireRole('admin');
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid team member ID.' }, { status: 400 });
    }
    const parsed = userActionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid team member update.' }, { status: 400 });
    }
    if (params.id === admin.userId && parsed.data.action === 'active' && !parsed.data.active) {
      return NextResponse.json({ success: false, error: 'You cannot deactivate your own account.' }, { status: 400 });
    }
    await dbConnect();
    const update = parsed.data.action === 'active'
      ? { active: parsed.data.active }
      : { passwordHash: await bcrypt.hash(parsed.data.password, 12) };
    const user = await User.findOneAndUpdate({ _id: params.id, role: 'editor' }, update, { new: true })
      .select('name email role active createdAt');
    if (!user) {
      return NextResponse.json({ success: false, error: 'Team member not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, user });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Unable to update dashboard user:', error);
    return NextResponse.json({ success: false, error: 'Unable to update team member.' }, { status: 500 });
  }
}
