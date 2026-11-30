'use client';

import { useState } from 'react';

interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  tour: string;
  pickupLocation: string;
  passengers: string;
  message: string;
  status: 'Pending' | 'Contacted' | 'Confirmed' | 'Cancelled';
  createdAt: string;
}

const statuses: EnquiryItem['status'][] = ['Pending', 'Contacted', 'Confirmed', 'Cancelled'];

export default function EnquiryManager({ enquiries: initial }: { enquiries: EnquiryItem[] }) {
  const [enquiries, setEnquiries] = useState(initial);
  const [error, setError] = useState('');

  async function updateStatus(item: EnquiryItem, status: EnquiryItem['status']) {
    try {
      const response = await fetch(`/api/enquiries/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error || 'Unable to update enquiry.');
        return;
      }
      setEnquiries(enquiries.map((current) => current.id === item.id ? { ...current, status } : current));
    } catch {
      setError('Unable to update enquiry. Check your connection and try again.');
    }
  }

  async function deleteEnquiry(item: EnquiryItem) {
    if (!window.confirm(`Delete the enquiry from ${item.name}?`)) return;
    try {
      const response = await fetch(`/api/enquiries/${item.id}`, { method: 'DELETE' });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error || 'Unable to delete enquiry.');
        return;
      }
      setEnquiries(enquiries.filter((current) => current.id !== item.id));
    } catch {
      setError('Unable to delete enquiry. Check your connection and try again.');
    }
  }

  return (
    <section className="mt-7 overflow-hidden rounded-2xl border border-earth-100 bg-white shadow-sm">
      {error && <p role="alert" className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {enquiries.length === 0 ? <p className="p-10 text-center text-earth-600">No enquiries yet.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-earth-50 text-xs uppercase text-earth-500">
              <tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Trip</th><th className="px-4 py-3">Message</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-earth-100">
              {enquiries.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-4 align-top"><p className="font-semibold text-earth-900">{item.name}</p><p className="mt-1 text-xs text-earth-500">{new Date(item.createdAt).toLocaleDateString('en-IN')}</p></td>
                  <td className="px-4 py-4 align-top text-earth-700"><a href={`tel:${item.phone}`} className="block hover:text-saffron-700">{item.phone}</a>{item.email && <a href={`mailto:${item.email}`} className="mt-1 block text-xs hover:text-saffron-700">{item.email}</a>}</td>
                  <td className="px-4 py-4 align-top text-earth-700">{item.tour || 'Custom tour'}<p className="mt-1 text-xs text-earth-500">{item.pickupLocation} · {item.passengers} passenger(s)</p></td>
                  <td className="max-w-xs px-4 py-4 align-top text-earth-700">{item.message || '—'}</td>
                  <td className="px-4 py-4 align-top"><label className="sr-only" htmlFor={`status-${item.id}`}>Status for {item.name}</label><select id={`status-${item.id}`} value={item.status} onChange={(event) => void updateStatus(item, event.target.value as EnquiryItem['status'])} className="rounded-lg border border-earth-200 px-2 py-1.5">{statuses.map((status) => <option key={status}>{status}</option>)}</select></td>
                  <td className="px-4 py-4 align-top"><button onClick={() => void deleteEnquiry(item)} className="font-semibold text-red-700 hover:underline">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
