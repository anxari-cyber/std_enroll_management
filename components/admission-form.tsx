'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpenCheck } from 'lucide-react';

export function AdmissionForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) || '').trim();
    const enrollment = text('courseName') || text('batchId') || text('batchName') ? {
      courseName: text('courseName'), batchId: text('batchId'), batchName: text('batchName'), enrollmentDate: text('enrollmentDate') || undefined,
    } : undefined;
    try {
      const response = await fetch('/api/students', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        name: text('name'), fatherName: text('fatherName'), gender: text('gender'), phone: text('phone'), email: text('email'), address: text('address'), admissionDate: text('admissionDate'), firstEnrollment: enrollment,
      }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Admission could not be saved.');
      router.push(`/students?admitted=${encodeURIComponent(data.student.registrationNo)}`); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Admission could not be saved.'); }
    finally { setBusy(false); }
  }
  const today = new Date().toISOString().slice(0, 10);
  return <>
    <Link href="/students" className="inline-flex items-center gap-1 text-sm font-semibold text-[#047f73]"><ArrowLeft size={16}/> Back to students</Link>
    <div className="mt-5 max-w-4xl">
      <p className="text-xs font-bold tracking-[.15em] text-[#059B8A]">STUDENT SERVICES</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">New admission</h1>
      <p className="mt-2 text-slate-500">Start a student record. You can add their first course and batch now or later.</p>
      <form onSubmit={submit} className="mt-7 space-y-5">
        <section className="panel">
          <div className="mb-6"><h2 className="text-lg font-bold">Student details</h2><p className="mt-1 text-sm text-slate-500">Registration number is assigned automatically when you save.</p></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Student full name" name="name" required placeholder="e.g. Alex Morgan" autoComplete="name"/>
            <Field label="Father / guardian name" name="fatherName" required placeholder="e.g. Jordan Morgan"/>
            <div><label htmlFor="gender" className="field-label">Gender</label><select className="field" id="gender" name="gender" defaultValue="Female"><option>Female</option><option>Male</option><option>Other</option></select></div>
            <Field label="Phone number" name="phone" type="tel" required placeholder="+1 555 0123" autoComplete="tel" minLength={7}/>
            <Field label="Email address" name="email" type="email" required placeholder="student@example.com" autoComplete="email"/>
            <Field label="Admission date" name="admissionDate" type="date" required defaultValue={today}/>
            <div className="sm:col-span-2"><label className="field-label" htmlFor="address">Home address</label><textarea className="field min-h-24 resize-y" id="address" name="address" required minLength={4} maxLength={500} placeholder="Street, city, region"/></div>
          </div>
        </section>
        <details className="panel group">
          <summary className="flex cursor-pointer list-none items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-[#059B8A]"><BookOpenCheck size={19}/></span><span className="flex-1"><strong className="block">Add first enrollment <span className="font-normal text-slate-400">· optional</span></strong><span className="mt-1 block text-sm text-slate-500">Record the course and batch this student is joining.</span></span><span aria-hidden="true" className="text-xl text-slate-400 transition group-open:rotate-90">›</span></summary>
          <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <Field label="Course name" name="courseName" placeholder="e.g. Web Development"/>
            <Field label="Batch ID" name="batchId" placeholder="e.g. WD-25-A"/>
            <Field label="Batch name" name="batchName" placeholder="e.g. Frontend Foundations"/>
            <Field label="Enrollment date" name="enrollmentDate" type="date" defaultValue={today}/>
          </div>
          <p className="mt-4 text-xs text-slate-500">If you start this section, complete course, batch ID, and batch name. Duplicate batches for the same student are not allowed.</p>
        </details>
        {error && <p role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row"><Link href="/students" className="secondary-btn justify-center">Cancel</Link><button className="primary-btn" disabled={busy}>{busy ? 'Saving admission…' : 'Save admission'}{!busy && <ArrowRight size={17}/>}</button></div>
      </form>
    </div>
  </>;
}
function Field({ label, name, type = 'text', ...props }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; autoComplete?: string; minLength?: number; defaultValue?: string }) {
  return <div><label className="field-label" htmlFor={name}>{label}</label><input className="field" id={name} name={name} type={type} {...props}/></div>;
}
