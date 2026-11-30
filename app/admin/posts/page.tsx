import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import dbConnect from '@/lib/mongodb';
import Post from '@/models/Post';
import { getCurrentUser } from '@/lib/auth';
import AdminShell from '../_components/AdminShell';
import DeletePostButton from './DeletePostButton';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Manage blog posts' };

interface PostsPageProps {
  searchParams: { search?: string; status?: string; category?: string; page?: string; saved?: string };
}

export default async function AdminPostsPage({ searchParams }: PostsPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/admin/login');
  }
  await dbConnect();
  const page = Math.max(1, Number(searchParams.page) || 1);
  const pageSize = 20;
  const filters: Record<string, unknown> = user.role === 'admin' ? {} : { 'author.id': user.userId };
  if (searchParams.status && ['draft', 'scheduled', 'published'].includes(searchParams.status)) {
    filters.status = searchParams.status;
  }
  if (searchParams.category) filters.category = searchParams.category;
  if (searchParams.search?.trim()) {
    filters.title = { $regex: searchParams.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  const [posts, total, categories] = await Promise.all([
    Post.find(filters).sort({ updatedAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Post.countDocuments(filters),
    Post.distinct('category', user.role === 'admin' ? {} : { 'author.id': user.userId }),
  ]);
  const filterQuery = new URLSearchParams();
  if (searchParams.search) filterQuery.set('search', searchParams.search);
  if (searchParams.status) filterQuery.set('status', searchParams.status);
  if (searchParams.category) filterQuery.set('category', searchParams.category);
  const previous = new URLSearchParams(filterQuery);
  previous.set('page', String(Math.max(1, page - 1)));
  const next = new URLSearchParams(filterQuery);
  next.set('page', String(page + 1));

  return (
    <AdminShell user={user}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-earth-900">Blog posts</h1>
          <p className="mt-2 text-earth-600">{total} post{total === 1 ? '' : 's'}</p>
        </div>
        {searchParams.saved && ['draft', 'published', 'scheduled'].includes(searchParams.saved) && (
          <p role="status" className="mt-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">
            {searchParams.saved === 'scheduled' ? 'Post scheduled successfully.' : searchParams.saved === 'published' ? 'Post published successfully.' : 'Draft saved successfully.'}
          </p>
        )}
        <Link href="/admin/posts/new" className="rounded-xl bg-saffron-500 px-5 py-3 font-semibold text-white hover:bg-saffron-600">Write a post</Link>
      </div>

      <form className="mt-7 grid gap-3 rounded-2xl border border-earth-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sr-only" htmlFor="search">Search titles</label>
        <input id="search" name="search" defaultValue={searchParams.search} placeholder="Search post titles" className="rounded-xl border border-earth-200 px-3 py-2 text-sm focus:border-saffron-500 focus:outline-none" />
        <label className="sr-only" htmlFor="status">Filter by status</label>
        <select id="status" name="status" defaultValue={searchParams.status ?? ''} className="rounded-xl border border-earth-200 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
        </select>
        <label className="sr-only" htmlFor="category">Filter by category</label>
        <select id="category" name="category" defaultValue={searchParams.category ?? ''} className="rounded-xl border border-earth-200 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
        <button className="rounded-xl bg-earth-800 px-4 py-2 text-sm font-semibold text-white hover:bg-earth-900">Apply filters</button>
      </form>

      <div className="mt-5 overflow-hidden rounded-2xl border border-earth-100 bg-white">
        {posts.length === 0 ? (
          <p className="p-10 text-center text-earth-600">No posts match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-earth-50 text-xs uppercase tracking-wide text-earth-500">
                <tr><th className="px-5 py-3">Title</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Updated</th><th className="px-5 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-earth-100">
                {posts.map((post) => {
                  const live = post.status !== 'draft' && post.publishedAt && post.publishedAt <= new Date();
                  return (
                    <tr key={String(post._id)}>
                      <td className="px-5 py-4 font-semibold text-earth-900">{post.title}</td>
                      <td className="px-5 py-4 text-earth-600">{post.category}</td>
                      <td className="px-5 py-4"><span className="rounded-full bg-earth-100 px-2.5 py-1 text-xs font-semibold capitalize text-earth-700">{post.status}</span></td>
                      <td className="px-5 py-4 text-earth-600">{new Date(post.updatedAt ?? Date.now()).toLocaleDateString('en-IN')}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link href={`/admin/posts/${String(post._id)}/edit`} className="font-semibold text-saffron-700 hover:underline">Edit</Link>
                          {live && <Link href={`/blog/${post.slug}`} target="_blank" className="font-semibold text-earth-700 hover:underline">View live</Link>}
                          {user.role === 'admin' && <DeletePostButton id={String(post._id)} />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {total > pageSize && (
          <div className="flex items-center justify-between border-t border-earth-100 px-5 py-4 text-sm">
            <Link aria-disabled={page <= 1} className={page <= 1 ? 'pointer-events-none text-earth-300' : 'font-semibold text-saffron-700'} href={`/admin/posts?${previous}`}>Previous</Link>
            <span className="text-earth-600">Page {page} of {Math.ceil(total / pageSize)}</span>
            <Link aria-disabled={page * pageSize >= total} className={page * pageSize >= total ? 'pointer-events-none text-earth-300' : 'font-semibold text-saffron-700'} href={`/admin/posts?${next}`}>Next</Link>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
