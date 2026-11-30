import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '../_components/AdminShell';
import UserManager from './UserManager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Manage team members' };

export default async function AdminUsersPage() {
  const admin = await getCurrentUser();
  if (!admin) redirect('/admin/login');
  if (admin.role !== 'admin') redirect('/admin');
  await dbConnect();
  const users = await User.find({}).select('name email role active createdAt').sort({ createdAt: -1 }).lean();
  return (
    <AdminShell user={admin}>
      <h1 className="text-3xl font-bold text-earth-900">Team members</h1>
      <p className="mt-2 text-earth-600">Create editor accounts and manage access.</p>
      <UserManager users={users.map((user) => ({
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        active: user.active,
      }))} />
    </AdminShell>
  );
}
