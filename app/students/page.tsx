import Link from 'next/link';
import { ArrowUpRight, Plus, UsersRound, UserRoundCheck, Search } from 'lucide-react';
import { Shell } from '@/components/shell';

type SearchParams = { admitted?: string; q?: string; status?: string };
const statusClass: Record<string, string> = { ACTIVE: 'bg-emerald-50 text-emerald-800', INACTIVE: 'bg-slate-100 text-slate-700', ALUMNI: 'bg-blue-50 text-blue-800' };
export default async function StudentsPage({ searchParams }: { searchParams: SearchParams }) {
  const query = (searchParams.q || '').trim();
  const selectedStatus = ['ACTIVE', 'INACTIVE', 'ALUMNI'].includes(searchParams.status || '') ? searchParams.status! : '';
  let students: Array<{ id: string; name: string; registrationNo: string; admissionDate: Date; phone: string; email: string; status: string; _count: { enrollments: number } }> = [];
  let total = 0; let activeEnrollments = 0; let error = '';
  if (!process.env.DATABASE_URL) error = 'Student records are unavailable. Add DATABASE_URL in the workspace Secrets panel, then apply the database schema described in the README.';
  else try {
    const [{ db }, { ensureSeeded }] = await Promise.all([import('@/lib/db'), import('@/lib/seed')]);
    await ensureSeeded();
    const where = {
      ...(selectedStatus ? { status: selectedStatus } : {}),
      ...(query ? { OR: [
        { name: { contains: query, mode: 'insensitive' as const } },
        { registrationNo: { contains: query, mode: 'insensitive' as const } },
        { phone: { contains: query, mode: 'insensitive' as const } },
        { email: { contains: query, mode: 'insensitive' as const } },
      ] } : {}),
    };
    [students, total, activeEnrollments] = await Promise.all([
      db.student.findMany({ where, include: { _count: { select: { enrollments: true } } }, orderBy: { admissionDate: 'desc' } }),
      db.student.count(), db.enrollment.count({ where: { status: 'ACTIVE' } }),
    ]);
  } catch (cause) {
    console.error('Could not load student dashboard', cause);
    error = 'Student records are unavailable. Set DATABASE_URL, then apply the database schema described in the README.';
  }
  return <Shell>
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold tracking-[.16em] text-[#059B8A]">STUDENT SERVICES</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Students</h1><p className="mt-2 text-slate-500">Keep every student’s learning journey moving forward.</p></div><Link href="/students/new" className="primary-btn"><Plus size={18}/> New admission</Link></div>
    {searchParams.admitted && <p role="status" className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Admission saved. Registration number <strong>{searchParams.admitted}</strong> has been assigned.</p>}
    {error ? <div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{error}</div> : <>
      <div className="mt-7 grid gap-4 sm:grid-cols-2"><Stat label="Total students" value={total} Icon={UsersRound} note="All registered learners"/><Stat label="Active enrollments" value={activeEnrollments} Icon={UserRoundCheck} note="Currently attending a batch"/></div>
      <section className="mt-7 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 className="font-bold text-slate-900">Student directory</h2><p className="mt-1 text-sm text-slate-500">{students.length} matching {students.length === 1 ? 'record' : 'records'}</p></div></div>
          <form method="get" className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
            <label className="relative"><span className="sr-only">Search students</span><Search aria-hidden="true" size={17} className="absolute left-3 top-3.5 text-slate-400"/><input className="field pl-10" type="search" name="q" defaultValue={query} placeholder="Name, registration, phone, or email"/></label>
            <label><span className="sr-only">Filter by student status</span><select className="field" name="status" defaultValue={selectedStatus}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="ALUMNI">Alumni</option></select></label>
            <button className="secondary-btn justify-center" type="submit">Search / filter</button>
          </form>
        </div>
        {students.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-semibold">Student</th><th className="px-5 py-3 font-semibold">Registration no.</th><th className="px-5 py-3 font-semibold">Contact</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Enrollments</th></tr></thead><tbody className="divide-y divide-slate-100">{students.map(student => <tr key={student.id} className="hover:bg-slate-50/80"><td className="px-5 py-4"><Link href={`/students/${student.id}`} className="font-semibold text-slate-800 hover:text-[#047f73]">{student.name}</Link><span className="mt-1 block text-xs text-slate-500">Admitted {student.admissionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</span></td><td className="px-5 py-4 font-medium text-[#047f73]">{student.registrationNo}</td><td className="px-5 py-4"><span className="block text-slate-700">{student.phone}</span><span className="mt-1 block text-xs text-slate-500">{student.email}</span></td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[student.status] || 'bg-slate-100 text-slate-700'}`}>{student.status}</span></td><td className="px-5 py-4 text-right font-medium text-slate-600">{student._count.enrollments}</td></tr>)}</tbody></table></div> : <div className="px-5 py-14 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-[#059B8A]"><UsersRound/></span><h3 className="mt-4 font-bold">{query || selectedStatus ? 'No students match these filters' : 'No student records yet'}</h3><p className="mt-1 text-sm text-slate-500">{query || selectedStatus ? 'Try another search or choose a different status.' : 'Start by admitting your first student.'}</p>{query || selectedStatus ? <Link href="/students" className="secondary-btn mt-5">Clear filters</Link> : <Link href="/students/new" className="primary-btn mt-5"><Plus size={17}/> Admit a student</Link>}</div>}
      </section>
    </>}
  </Shell>;
}
function Stat({ label, value, note, Icon }: { label: string; value: number; note: string; Icon: typeof UsersRound }) {
  return <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p></div><span className="rounded-xl bg-teal-50 p-3 text-[#059B8A]"><Icon size={20}/></span></div><p className="mt-3 flex items-center gap-1 text-xs text-slate-500">{note} <ArrowUpRight size={13}/></p></div>;
}
