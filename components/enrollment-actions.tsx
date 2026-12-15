'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleOff } from 'lucide-react';

export function EnrollmentActions({ id }: { id: string }) {
  const router = useRouter();
  const [showDrop, setShowDrop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function update(status: 'COMPLETED' | 'DROPPED', reason?: string) {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/enrollments/${encodeURIComponent(id)}`, {
        method: 'PATCH', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(status === 'DROPPED' ? { status, reason } : { status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to update enrollment.');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update enrollment.');
    } finally { setBusy(false); }
  }

  function drop(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void update('DROPPED', String(form.get('reason') || '').trim());
  }

  return <div className="mt-5 border-t border-slate-100 pt-4">
    <div className="flex flex-wrap gap-2">
      <button type="button" className="secondary-btn" disabled={busy} onClick={() => void update('COMPLETED')}><Check size={16}/> {busy ? 'Saving…' : 'Mark completed'}</button>
      <button type="button" className="secondary-btn" disabled={busy} aria-expanded={showDrop} onClick={() => { setShowDrop(value => !value); setError(''); }}><CircleOff size={16}/> Drop enrollment</button>
    </div>
    {showDrop && <form onSubmit={drop} className="mt-4 rounded-xl bg-slate-50 p-4">
      <label htmlFor={`reason-${id}`} className="field-label">Reason for dropping <span className="text-rose-700">(required)</span></label>
      <textarea id={`reason-${id}`} name="reason" className="field min-h-20 resize-y" required maxLength={500} placeholder="Explain why this enrollment is being dropped."/>
      <div className="mt-3 flex flex-wrap items-center gap-3"><button className="primary-btn" disabled={busy}>{busy ? 'Saving…' : 'Confirm drop'}</button><button type="button" className="secondary-btn" disabled={busy} onClick={() => setShowDrop(false)}>Cancel</button></div>
    </form>}
    {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
  </div>;
}
