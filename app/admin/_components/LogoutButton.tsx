'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const [error, setError] = useState('');
  const router = useRouter();

  async function logout() {
    setError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) {
        setError('Could not sign out. Please try again.');
        return;
      }
      router.replace('/admin/login');
      router.refresh();
    } catch {
      setError('Could not sign out. Check your connection and try again.');
    }
  }

  return (
    <div>
      <button onClick={logout} className="mt-2 rounded-lg border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10">
        Sign out
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-200">{error}</p>}
    </div>
  );
}
