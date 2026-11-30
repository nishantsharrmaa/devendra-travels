import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import dbConnect from '@/lib/mongodb';
import Enquiry from '@/lib/models/Enquiry';
import { AuthorizationError, requireRole } from '@/lib/auth';
import { hasValidOrigin } from '@/lib/csrf';

export const dynamic = 'force-dynamic';

const enquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.union([z.string().email().max(254), z.literal('')]).optional().default(''),
  phone: z.string().trim().min(5).max(40),
  tour: z.string().max(120).optional().default(''),
  pickupLocation: z.string().max(200).optional().default(''),
  passengers: z.union([z.string().max(20), z.number().int().positive()]).optional().transform((value) => String(value ?? '')),
  message: z.string().max(5000).optional().default(''),
});

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }
  const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Please enter a name and valid phone number.' }, { status: 400 });
  }
  try {
    await dbConnect();
    const enquiry = await Enquiry.create(parsed.data);

    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.SMTP_EMAIL, pass: process.env.SMTP_PASSWORD },
      });
      await transporter.sendMail({
        from: process.env.SMTP_EMAIL,
        to: process.env.ADMIN_EMAIL,
        subject: `New Enquiry from ${parsed.data.name}`,
        text: `New enquiry from Devendra Travels website.\n\nName: ${parsed.data.name}\nEmail: ${parsed.data.email || 'N/A'}\nPhone: ${parsed.data.phone}\nPickup: ${parsed.data.pickupLocation || 'N/A'}\nPassengers: ${parsed.data.passengers || 'N/A'}\nTour: ${parsed.data.tour || 'N/A'}\nMessage: ${parsed.data.message}`,
      });
    } catch (emailError) {
      console.error('Error sending enquiry email:', emailError);
    }

    return NextResponse.json({ success: true, enquiry }, { status: 201 });
  } catch (error) {
    console.error('Error creating enquiry:', error);
    return NextResponse.json({ success: false, error: 'Unable to save your enquiry right now.' }, { status: 500 });
  }
}

export async function GET() {
  try {
    await requireRole('admin');
    await dbConnect();
    const enquiries = await Enquiry.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, enquiries });
  } catch (error) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Error loading enquiries:', error);
    return NextResponse.json({ success: false, error: 'Unable to load enquiries.' }, { status: 500 });
  }
}
