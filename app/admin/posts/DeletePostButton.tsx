'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeletePostButton({ id }: { id: string }) {
  const [error, setError] = useState('');
  const router = useRouter();

  async function remove() {
    if (!window.confirm('Delete this blog post permanently?')) return;
    setError('');
    try {
      const response = await fetch(`/api/admin/posts/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        setError(data.error || 'Unable to delete post.');
        return;
      }
      router.refresh();
    } catch {
      setError('Unable to delete post. Check your connection and try again.');
    }
  }

  return (
    <span>
      <button onClick={remove} className="font-semibold text-red-700 hover:underline">Delete</button>
      {error && <span role="alert" className="ml-2 text-xs text-red-700">{error}</span>}
    </span>
  );
}
