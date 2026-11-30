'use client';

import { FormEvent, useState } from 'react';

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        setError(data.error || 'Unable to sign in.');
        return;
      }
      window.location.assign(nextPath);
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-earth-900 px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl md:p-10">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-saffron-500 text-xl font-bold text-white">DS</div>
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-saffron-700">Devendra Travels</p>
        <h1 className="mt-2 text-center text-3xl font-bold text-earth-900">Admin sign in</h1>
        <p className="mt-2 text-center text-sm text-earth-600">Sign in to write and publish travel guides.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-semibold text-earth-800">Email</label>
            <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required className="w-full rounded-xl border border-earth-200 px-4 py-3 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-semibold text-earth-800">Password</label>
            <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required className="w-full rounded-xl border border-earth-200 px-4 py-3 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200" />
          </div>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-saffron-500 px-4 py-3 font-semibold text-white hover:bg-saffron-600 disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  );
}
