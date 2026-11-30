import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Post from '@/models/Post';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from './_components/AdminShell';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Blog dashboard' };

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/admin/login');
  }
  await dbConnect();
  const now = new Date();
  const scope = user.role === 'admin' ? {} : { 'author.id': user.userId };
  const [total, published, drafts, scheduled, recentPosts, seoReady, seoReviewCount, seoReviewPosts, noIndexCount] = await Promise.all([
    Post.countDocuments(scope),
    Post.countDocuments({ ...scope, $or: [{ status: 'published', publishedAt: { $lte: now } }, { status: 'scheduled', publishedAt: { $lte: now } }] }),
    Post.countDocuments({ ...scope, status: 'draft' }),
    Post.countDocuments({ ...scope, status: 'scheduled', publishedAt: { $gt: now } }),
    Post.find(scope).sort({ updatedAt: -1 }).limit(5).lean(),
    Post.countDocuments({
      ...scope,
      $or: [{ status: 'published', publishedAt: { $lte: now } }, { status: 'scheduled', publishedAt: { $lte: now } }],
      seoTitle: { $nin: [null, ''] },
      metaDescription: { $nin: [null, ''] },
      focusKeyword: { $nin: [null, ''] },
      noIndex: { $ne: true },
    }),
    Post.countDocuments({
      ...scope,
      $or: [
        { seoTitle: { $in: [null, ''] } },
        { metaDescription: { $in: [null, ''] } },
        { focusKeyword: { $in: [null, ''] } },
      ],
    }),
    Post.find({
      ...scope,
      $or: [
        { seoTitle: { $in: [null, ''] } },
        { metaDescription: { $in: [null, ''] } },
        { focusKeyword: { $in: [null, ''] } },
      ],
    })
      .select('title status seoTitle metaDescription focusKeyword updatedAt')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Post.countDocuments({
      ...scope,
      $or: [{ status: 'published', publishedAt: { $lte: now } }, { status: 'scheduled', publishedAt: { $lte: now } }],
      noIndex: true,
    }),
  ]);
  return (
    <AdminShell user={user}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-saffron-700">Welcome back, {user.name}</p>
          <h1 className="mt-1 text-3xl font-bold text-earth-900">Blog dashboard</h1>
          <p className="mt-2 text-earth-600">Create and manage your travel guides.</p>
        </div>
        <Link href="/admin/posts/new" className="rounded-xl bg-saffron-500 px-5 py-3 font-semibold text-white hover:bg-saffron-600">Write a post</Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total posts', total],
          ['Published', published],
          ['Drafts', drafts],
          ['Scheduled', scheduled],
        ].map(([label, count]) => (
          <div key={label} className="rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-earth-600">{label}</p>
            <p className="mt-2 text-3xl font-bold text-earth-900">{count}</p>
          </div>
        ))}
      </div>
      <section className="mt-8 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-earth-900">SEO health</h2>
            <p className="mt-1 text-sm text-earth-600">Content checks only — this dashboard does not track Google rankings or traffic.</p>
          </div>
          <Link href="/admin/posts" className="text-sm font-semibold text-saffron-700 hover:underline">Review all posts</Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-sm text-green-800">Live and SEO complete</p>
            <p className="mt-1 text-2xl font-bold text-green-900">{seoReady}</p>
            <p className="mt-1 text-xs text-green-800">Has SEO title, meta description and focus keyword; not set to noindex.</p>
          </div>
          <div className="rounded-xl bg-amber-50 p-4">
            <p className="text-sm text-amber-800">Missing SEO details</p>
            <p className="mt-1 text-2xl font-bold text-amber-900">{seoReviewCount}</p>
            <p className="mt-1 text-xs text-amber-800">Posts missing at least one core search field.</p>
          </div>
          <div className="rounded-xl bg-earth-50 p-4">
            <p className="text-sm text-earth-700">Live set to noindex</p>
            <p className="mt-1 text-2xl font-bold text-earth-900">{noIndexCount}</p>
            <p className="mt-1 text-xs text-earth-700">Confirm these should stay out of search results.</p>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="font-bold text-earth-900">Next to optimize</h3>
          {seoReviewPosts.length === 0 ? (
            <p className="mt-3 rounded-xl bg-green-50 p-4 text-sm text-green-800">Every post has a title, meta description and focus keyword. Nice work!</p>
          ) : (
            <div className="mt-2 divide-y divide-earth-100">
              {seoReviewPosts.map((post) => {
                const missing = [
                  !post.seoTitle?.trim() && 'SEO title',
                  !post.metaDescription?.trim() && 'Meta description',
                  !post.focusKeyword?.trim() && 'Focus keyword',
                ].filter(Boolean);
                return (
                  <div key={String(post._id)} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-earth-900">{post.title}</p>
                      <p className="mt-1 text-xs text-earth-500">
                        <span className="capitalize">{post.status}</span> · Missing {missing.join(', ')}
                      </p>
                    </div>
                    <Link href={`/admin/posts/${String(post._id)}/edit`} className="shrink-0 text-sm font-semibold text-saffron-700 hover:underline">Add SEO details</Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <section className="mt-8 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm md:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-earth-900">Recently updated</h2>
          <Link href="/admin/posts" className="text-sm font-semibold text-saffron-700 hover:underline">All posts</Link>
        </div>
        {recentPosts.length === 0 ? (
          <p className="py-10 text-center text-earth-600">No posts yet. Start writing your first travel guide.</p>
        ) : (
          <div className="divide-y divide-earth-100">
            {recentPosts.map((post) => (
              <div key={String(post._id)} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold text-earth-900">{post.title}</p>
                  <p className="mt-1 text-xs text-earth-500">{post.category} · Updated {new Date(post.updatedAt ?? Date.now()).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-earth-100 px-3 py-1 text-xs font-semibold capitalize text-earth-700">{post.status}</span>
                  <Link href={`/admin/posts/${String(post._id)}/edit`} className="text-sm font-semibold text-saffron-700 hover:underline">Edit</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
