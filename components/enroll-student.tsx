'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X } from 'lucide-react';

export function EnrollStudent({ studentId }: { studentId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) || '').trim();
    try {
      const response = await fetch(`/api/students/${encodeURIComponent(studentId)}/enrollments`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ courseName: text('courseName'), batchId: text('batchId'), batchName: text('batchName'), enrollmentDate: text('enrollmentDate') || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to add enrollment.');
      setOpen(false); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to add enrollment.'); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-col items-start gap-3 sm:items-end">
    <button className="primary-btn" type="button" aria-expanded={open} onClick={() => { setOpen(value => !value); setError(''); }}>{open ? <X size={17}/> : <Plus size={17}/>} {open ? 'Close' : 'Enroll'}</button>
    {open && <form onSubmit={submit} className="panel w-full sm:w-[min(100%,32rem)]">
      <h3 className="font-bold text-slate-900">Add an enrollment</h3><p className="mt-1 text-sm text-slate-500">Enter the course and batch details for this student.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Course name" name="courseName" required placeholder="e.g. Web Development"/>
        <Field label="Batch ID" name="batchId" required placeholder="e.g. WD-25-A"/>
        <Field label="Batch name" name="batchName" required placeholder="e.g. Frontend Foundations"/>
        <Field label="Enrollment date" name="enrollmentDate" type="date"/>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2"><button className="primary-btn" disabled={busy}>{busy ? 'Saving…' : 'Save enrollment'}</button><button className="secondary-btn" type="button" disabled={busy} onClick={() => setOpen(false)}>Cancel</button></div>
    </form>}
  </div>;
}
function Field({ label, name, type = 'text', ...props }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string }) {
  return <div><label className="field-label" htmlFor={`enroll-${name}`}>{label}</label><input className="field" id={`enroll-${name}`} name={name} type={type} {...props}/></div>;
}
