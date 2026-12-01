import Link from 'next/link';
import { SessionUser } from '@/lib/session';
import LogoutButton from './LogoutButton';
import AdminNavigation from './AdminNavigation';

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
        <AdminNavigation isAdmin={user.role === 'admin'} />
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
