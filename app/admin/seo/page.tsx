import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Post from '@/models/Post';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '../_components/AdminShell';
import SeoTools from './SeoTools';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'SEO tools' };

export default async function AdminSeoPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');

  await dbConnect();
  const scope = user.role === 'admin' ? {} : { 'author.id': user.userId };
  const posts = await Post.find(scope)
    .select('title slug excerpt content category tags seoTitle metaDescription focusKeyword canonicalUrl noIndex status publishedAt updatedAt')
    .sort({ updatedAt: -1 })
    .lean();

  const serializablePosts = posts.map((post) => ({
    id: String(post._id),
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    category: post.category,
    tags: post.tags,
    seoTitle: post.seoTitle ?? '',
    metaDescription: post.metaDescription ?? '',
    focusKeyword: post.focusKeyword ?? '',
    canonicalUrl: post.canonicalUrl ?? '',
    noIndex: post.noIndex,
    status: post.status,
  }));

  return (
    <AdminShell user={user}>
      <SeoTools posts={serializablePosts} />
    </AdminShell>
  );
}
