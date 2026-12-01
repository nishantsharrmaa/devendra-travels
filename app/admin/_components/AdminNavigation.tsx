'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const baseClass = 'rounded-lg px-3 py-2 text-sm';
const activeClass = 'bg-saffron-500 font-semibold text-white hover:bg-saffron-600';
const inactiveClass = 'text-white hover:bg-white/10';

export default function AdminNavigation({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const isPostsPage = pathname.startsWith('/admin/posts') && pathname !== '/admin/posts/new';

  return (
    <nav aria-label="Admin navigation" className="flex gap-2 overflow-x-auto md:flex-col">
      <Link aria-current={pathname === '/admin' ? 'page' : undefined} className={`${baseClass} ${pathname === '/admin' ? activeClass : inactiveClass}`} href="/admin">Overview</Link>
      <Link aria-current={isPostsPage ? 'page' : undefined} className={`${baseClass} ${isPostsPage ? activeClass : inactiveClass}`} href="/admin/posts">All posts</Link>
      <Link aria-current={pathname === '/admin/seo' ? 'page' : undefined} className={`${baseClass} ${pathname === '/admin/seo' ? activeClass : inactiveClass}`} href="/admin/seo">SEO tools</Link>
      <Link aria-current={pathname === '/admin/posts/new' ? 'page' : undefined} className={`${baseClass} ${pathname === '/admin/posts/new' ? activeClass : inactiveClass}`} href="/admin/posts/new">Write a post</Link>
      {isAdmin && (
        <Link aria-current={pathname === '/admin/enquiries' ? 'page' : undefined} className={`${baseClass} ${pathname === '/admin/enquiries' ? activeClass : inactiveClass}`} href="/admin/enquiries">Enquiries</Link>
      )}
      {isAdmin && (
        <Link aria-current={pathname === '/admin/users' ? 'page' : undefined} className={`${baseClass} ${pathname === '/admin/users' ? activeClass : inactiveClass}`} href="/admin/users">Team members</Link>
      )}
    </nav>
  );
}
