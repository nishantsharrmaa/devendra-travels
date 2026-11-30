import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '@/app/admin/_components/AdminShell';
import PostForm from '@/app/admin/_components/PostForm';

export const metadata: Metadata = { title: 'Write a blog post' };

export default async function NewPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  return (
    <AdminShell user={user}>
      <PostForm authorName={user.name} />
    </AdminShell>
  );
}
