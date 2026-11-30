'use client';

import { FormEvent, useState } from 'react';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor';
  active: boolean;
}

export default function UserManager({ users: initialUsers }: { users: ManagedUser[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function createEditor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const result = await response.json() as { error?: string; user?: ManagedUser };
      if (!response.ok || !result.user) {
        setError(result.error || 'Unable to create editor.');
        return;
      }
      setUsers([result.user, ...users]);
      setName('');
      setEmail('');
      setPassword('');
      setNotice('Editor account created.');
    } catch {
      setError('Unable to create editor. Check your connection and try again.');
    }
  }

  async function toggleActive(user: ManagedUser) {
    setError('');
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'active', active: !user.active }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error || 'Unable to update this account.');
        return;
      }
      setUsers(users.map((item) => item.id === user.id ? { ...item, active: !item.active } : item));
    } catch {
      setError('Unable to update this account. Check your connection and try again.');
    }
  }

  async function resetPassword(user: ManagedUser) {
    const nextPassword = window.prompt(`Enter a new password for ${user.email} (at least 12 characters):`);
    if (!nextPassword) return;
    setError('');
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset-password', password: nextPassword }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error || 'Unable to reset password.');
        return;
      }
      setNotice(`Password reset for ${user.email}.`);
    } catch {
      setError('Unable to reset password. Check your connection and try again.');
    }
  }

  return (
    <div className="mt-7 grid gap-6 xl:grid-cols-[360px_1fr]">
      <form onSubmit={createEditor} className="h-fit space-y-4 rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-earth-900">Add an editor</h2>
        <label className="block text-sm font-semibold text-earth-800">Name<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className="mt-1 w-full rounded-xl border border-earth-200 px-3 py-2.5 font-normal" /></label>
        <label className="block text-sm font-semibold text-earth-800">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-1 w-full rounded-xl border border-earth-200 px-3 py-2.5 font-normal" /></label>
        <label className="block text-sm font-semibold text-earth-800">Temporary password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={12} maxLength={72} className="mt-1 w-full rounded-xl border border-earth-200 px-3 py-2.5 font-normal" /><span className="mt-1 block text-xs font-normal text-earth-500">12–72 UTF-8 bytes; share it with the editor securely.</span></label>
        <button className="w-full rounded-xl bg-saffron-500 px-4 py-3 font-semibold text-white hover:bg-saffron-600">Create editor</button>
      </form>

      <section className="rounded-2xl border border-earth-100 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-earth-900">Accounts</h2>
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
        <div className="divide-y divide-earth-100">
          {users.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-semibold text-earth-900">{user.name}</p>
                <p className="text-sm text-earth-600">{user.email} · {user.role}</p>
                <p className={`mt-1 text-xs font-semibold ${user.active ? 'text-green-700' : 'text-red-700'}`}>{user.active ? 'Active' : 'Deactivated'}</p>
              </div>
              <div className="flex gap-3">
                {user.role === 'editor' && <>
                  <button type="button" onClick={() => void resetPassword(user)} className="text-sm font-semibold text-saffron-700 hover:underline">Reset password</button>
                  <button type="button" onClick={() => void toggleActive(user)} className="text-sm font-semibold text-earth-700 hover:underline">{user.active ? 'Deactivate' : 'Activate'}</button>
                </>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
