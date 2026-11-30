import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Enquiry from '@/lib/models/Enquiry';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '../_components/AdminShell';
import EnquiryManager from './EnquiryManager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Manage enquiries' };

export default async function AdminEnquiriesPage() {
  const admin = await getCurrentUser();
  if (!admin) redirect('/admin/login');
  if (admin.role !== 'admin') redirect('/admin');
  await dbConnect();
  const enquiries = await Enquiry.find({}).sort({ createdAt: -1 }).lean();
  return (
    <AdminShell user={admin}>
      <h1 className="text-3xl font-bold text-earth-900">Customer enquiries</h1>
      <p className="mt-2 text-earth-600">Review booking requests and track follow-up status.</p>
      <EnquiryManager enquiries={enquiries.map((item) => ({
        id: String(item._id),
        name: item.name,
        email: item.email,
        phone: item.phone,
        tour: item.tour,
        pickupLocation: item.pickupLocation,
        passengers: item.passengers,
        message: item.message,
        status: item.status,
        createdAt: item.createdAt.toISOString(),
      }))} />
    </AdminShell>
  );
}
