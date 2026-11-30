import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import Post from '@/models/Post';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '@/app/admin/_components/AdminShell';
import PostForm from '@/app/admin/_components/PostForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Edit blog post' };

interface EditPageProps {
  params: { id: string };
}

export default async function EditPostPage({ params }: EditPageProps) {
  const user = await getCurrentUser();
  if (!user) redirect('/admin/login');
  if (!mongoose.Types.ObjectId.isValid(params.id)) notFound();
  await dbConnect();
  const post = await Post.findById(params.id).lean();
  if (!post || (user.role !== 'admin' && post.author.id !== user.userId)) notFound();

  return (
    <AdminShell user={user}>
      <PostForm
        post={{
          id: String(post._id),
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          category: post.category,
          tags: post.tags,
          status: post.status,
          publishedAt: post.publishedAt?.toISOString(),
          seoTitle: post.seoTitle ?? '',
          metaDescription: post.metaDescription ?? '',
          focusKeyword: post.focusKeyword ?? '',
          canonicalUrl: post.canonicalUrl ?? '',
          noIndex: post.noIndex,
        }}
        authorName={post.author.name}
      />
    </AdminShell>
  );
}
