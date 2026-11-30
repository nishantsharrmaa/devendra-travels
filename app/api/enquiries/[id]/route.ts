import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import Enquiry from '@/lib/models/Enquiry';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';

interface RouteContext {
  params: { id: string };
}

const updateSchema = z.object({
  status: z.enum(['Pending', 'Contacted', 'Confirmed', 'Cancelled']),
});

export async function PUT(request: NextRequest, { params }: RouteContext) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    await requireRole('admin');
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid enquiry ID.' }, { status: 400 });
    }
    const parsed = updateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: 'Invalid enquiry status.' }, { status: 400 });
    }
    await dbConnect();
    const enquiry = await Enquiry.findByIdAndUpdate(params.id, parsed.data, { new: true });
    if (!enquiry) {
      return NextResponse.json({ success: false, error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, enquiry });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Error updating enquiry:', error);
    return NextResponse.json({ success: false, error: 'Unable to update enquiry.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    await requireRole('admin');
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ success: false, error: 'Invalid enquiry ID.' }, { status: 400 });
    }
    await dbConnect();
    const enquiry = await Enquiry.findByIdAndDelete(params.id);
    if (!enquiry) {
      return NextResponse.json({ success: false, error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Error deleting enquiry:', error);
    return NextResponse.json({ success: false, error: 'Unable to delete enquiry.' }, { status: 500 });
  }
}
