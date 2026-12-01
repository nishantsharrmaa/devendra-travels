import Link from 'next/link';
import { SessionUser } from '@/lib/session';
import LogoutButton from './LogoutButton';

export default function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-earth-50 md:flex">
      <aside className="w-full bg-earth-900 p-5 text-white md:min-h-screen md:w-64 md:p-6">
        <Link href="/admin" className="mb-6 flex items-center gap-3 md:mb-10">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-saffron-500 font-bold">DS</span>
          <span>
            <span className="block font-bold">Blog dashboard</span>
            <span className="text-xs text-earth-300">Devendra Travels</span>
          </span>
        </Link>
        <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto md:flex-col">
          <Link className="rounded-lg px-3 py-2 text-sm hover:bg-white/10" href="/admin">Overview</Link>
          <Link className="rounded-lg px-3 py-2 text-sm hover:bg-white/10" href="/admin/posts">All posts</Link>
          <Link className="rounded-lg px-3 py-2 text-sm hover:bg-white/10" href="/admin/seo">SEO tools</Link>
          <Link className="rounded-lg bg-saffron-500 px-3 py-2 text-sm font-semibold text-white hover:bg-saffron-600" href="/admin/posts/new">Write a post</Link>
          {user.role === 'admin' && (
            <Link className="rounded-lg px-3 py-2 text-sm hover:bg-white/10" href="/admin/enquiries">Enquiries</Link>
          )}
          {user.role === 'admin' && (
            <Link className="rounded-lg px-3 py-2 text-sm hover:bg-white/10" href="/admin/users">Team members</Link>
          )}
        </nav>
        <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 md:mt-10 md:block">
          <div className="text-sm">
            <p className="font-semibold">{user.name}</p>
            <p className="text-xs capitalize text-earth-300">{user.role}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-5 md:p-10">{children}</div>
    </div>
  );
}
