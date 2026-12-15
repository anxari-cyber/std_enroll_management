import Link from 'next/link';
import { BookOpenCheck } from 'lucide-react';
import { Shell } from '@/components/shell';

type Filters = { course?: string; batch?: string; status?: string };
const badgeClass: Record<string, string> = { ACTIVE: 'bg-emerald-50 text-emerald-800', COMPLETED: 'bg-blue-50 text-blue-800', DROPPED: 'bg-rose-50 text-rose-800' };
export default async function EnrollmentsPage({ searchParams }: { searchParams: Filters }) {
  const course = (searchParams.course || '').trim();
  const batch = (searchParams.batch || '').trim();
  const status = ['ACTIVE', 'COMPLETED', 'DROPPED'].includes(searchParams.status || '') ? searchParams.status! : '';
  let items: Array<{ id: string; courseName: string; batchId: string; batchName: string; enrollmentDate: Date; status: string; dropReason: string | null; student: { id: string; name: string; registrationNo: string } }> = [];
  let courses: string[] = []; let batches: string[] = []; let error = '';
  if (!process.env.DATABASE_URL) {
    error = 'Enrollment records are unavailable. Add DATABASE_URL in the workspace Secrets panel, then apply the database schema described in the README.';
  } else {
    try {
      const [{ db }, { ensureSeeded }] = await Promise.all([import('@/lib/db'), import('@/lib/seed')]);
      await ensureSeeded();
      const [results, courseRows, batchRows] = await Promise.all([
        db.enrollment.findMany({ where: {
          ...(course ? { courseName: course } : {}),
          ...(batch ? { batchId: batch } : {}),
          ...(status ? { status } : {}),
        }, include: { student: { select: { id: true, name: true, registrationNo: true } } }, orderBy: { enrollmentDate: 'desc' } }),
        db.enrollment.findMany({ distinct: ['courseName'], select: { courseName: true }, orderBy: { courseName: 'asc' } }),
        db.enrollment.findMany({ distinct: ['batchId'], select: { batchId: true }, orderBy: { batchId: 'asc' } }),
      ]);
      items = results; courses = courseRows.map(row => row.courseName); batches = batchRows.map(row => row.batchId);
    } catch (cause) {
      console.error('Could not load enrollment list', cause);
      error = 'Enrollment records are unavailable. Add DATABASE_URL in the workspace Secrets panel, then apply the database schema described in the README.';
    }
  }
  return <Shell>
    <div><p className="text-xs font-bold tracking-[.16em] text-[#059B8A]">STUDENT SERVICES</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Enrollments</h1><p className="mt-2 text-slate-500">Review every course and batch assignment.</p></div>
    {error ? <div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{error}</div> : <>
      <form method="get" className="mt-7 grid gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label><span className="field-label">Course</span><select className="field" name="course" defaultValue={course}><option value="">All courses</option>{courses.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
        <label><span className="field-label">Batch</span><select className="field" name="batch" defaultValue={batch}><option value="">All batches</option>{batches.map(id => <option key={id} value={id}>{id}</option>)}</select></label>
        <label><span className="field-label">Status</span><select className="field" name="status" defaultValue={status}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="COMPLETED">Completed</option><option value="DROPPED">Dropped</option></select></label>
        <div className="flex items-end gap-2"><button className="primary-btn flex-1" type="submit">Apply filters</button><Link href="/enrollments" className="secondary-btn">Clear</Link></div>
      </form>
      <p className="mt-5 text-sm text-slate-500">{items.length} matching {items.length === 1 ? 'enrollment' : 'enrollments'}</p>
      {items.length ? <div className="mt-3 space-y-3">{items.map(item => <article key={item.id} className="panel"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div className="flex gap-4"><span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-[#059B8A] sm:grid"><BookOpenCheck size={20}/></span><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{item.courseName} · {item.batchId}</p><h2 className="mt-1 font-bold text-slate-900">{item.batchName}</h2><Link href={`/students/${item.student.id}`} className="mt-1 inline-block text-sm font-medium text-slate-600 hover:text-teal-700">{item.student.name} <span className="text-slate-400">· {item.student.registrationNo}</span></Link><p className="mt-1 text-xs text-slate-500">Enrolled {formatDate(item.enrollmentDate)}</p></div></div><span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${badgeClass[item.status] || 'bg-slate-100 text-slate-700'}`}>{item.status}</span></div>{item.status === 'DROPPED' && item.dropReason && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-900"><strong>Drop reason:</strong> {item.dropReason}</p>}</article>)}</div> : <div className="panel mt-3 py-12 text-center"><BookOpenCheck className="mx-auto text-slate-300" size={30}/><h2 className="mt-3 font-bold">No enrollments match these filters</h2><p className="mt-1 text-sm text-slate-500">Try a different course, batch, or status.</p><Link href="/enrollments" className="secondary-btn mt-4">Clear filters</Link></div>}
    </>}
  </Shell>;
}
function formatDate(value: Date) { return value.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }
