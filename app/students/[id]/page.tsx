import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { Shell } from '@/components/shell';
import { EnrollmentActions } from '@/components/enrollment-actions';
import { EnrollStudent } from '@/components/enroll-student';

export const runtime = 'nodejs';
export default async function StudentProfile({ params }: { params: { id: string } }) {
  if (!process.env.DATABASE_URL) return <Shell><div role="alert" className="panel border-amber-200 bg-amber-50 text-sm text-amber-900">Student records are unavailable. Add DATABASE_URL in the workspace Secrets panel, then apply the database schema described in the README.</div></Shell>;
  let student;
  try {
    const [{ db }, { ensureSeeded }] = await Promise.all([import('@/lib/db'), import('@/lib/seed')]);
    await ensureSeeded();
    student = await db.student.findUnique({
      where: { id: params.id },
      include: { enrollments: { orderBy: { enrollmentDate: 'desc' } } },
    });
  } catch (cause) {
    console.error('Could not load student profile', cause);
    return <Shell><div role="alert" className="panel border-amber-200 bg-amber-50 text-sm text-amber-900">Student records are unavailable. Check DATABASE_URL and confirm the database schema has been applied.</div></Shell>;
  }
  if (!student) notFound();

  return <Shell>
    <Link href="/students" className="inline-flex items-center gap-1 text-sm font-semibold text-[#047f73]"><ArrowLeft size={16}/> Back to students</Link>
    <section className="panel mt-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div><p className="text-xs font-bold tracking-[.15em] text-[#059B8A]">STUDENT PROFILE · {student.registrationNo}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{student.name}</h1><p className="mt-2 text-sm text-slate-500">Admitted {formatDate(student.admissionDate)}</p></div>
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${student.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{student.status}</span>
      </div>
      <dl className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
        <Detail icon={<UserRound size={17}/>} label="Father / guardian" value={student.fatherName}/>
        <Detail icon={<UserRound size={17}/>} label="Gender" value={student.gender}/>
        <Detail icon={<Phone size={17}/>} label="Phone" value={student.phone}/>
        <Detail icon={<Mail size={17}/>} label="Email" value={student.email}/>
        <Detail icon={<MapPin size={17}/>} label="Address" value={student.address}/>
        <Detail icon={<CalendarDays size={17}/>} label="Admission date" value={formatDate(student.admissionDate)}/>
      </dl>
    </section>

    <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold tracking-[.15em] text-[#059B8A]">LEARNING JOURNEY</p><h2 className="mt-1 text-2xl font-bold text-slate-900">Enrollment history</h2><span className="mt-2 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">{student.enrollments.length} {student.enrollments.length === 1 ? 'enrollment' : 'enrollments'}</span></div><EnrollStudent studentId={student.id}/></div>
    {student.enrollments.length ? <div className="mt-4 space-y-4">{student.enrollments.map(enrollment => <article key={enrollment.id} className="panel">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{enrollment.batchId}</p><h3 className="mt-1 text-lg font-bold text-slate-900">{enrollment.courseName}</h3><p className="mt-1 text-sm text-slate-600">{enrollment.batchName}</p><p className="mt-2 text-xs text-slate-500">Enrolled {formatDate(enrollment.enrollmentDate)}</p></div><span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${enrollment.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : enrollment.status === 'COMPLETED' ? 'bg-blue-50 text-blue-800' : 'bg-rose-50 text-rose-800'}`}>{enrollment.status}</span></div>
      {enrollment.status === 'DROPPED' && enrollment.dropReason && <p className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-900"><strong>Drop reason:</strong> {enrollment.dropReason}</p>}
      {enrollment.status === 'ACTIVE' && <EnrollmentActions id={enrollment.id}/>}
    </article>)}</div> : <div className="panel mt-4 py-10 text-center"><p className="font-semibold text-slate-800">No enrollment history yet</p><p className="mt-1 text-sm text-slate-500">This student has not been assigned to a course batch.</p></div>}
  </Shell>;
}
function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex gap-3"><span className="mt-0.5 text-teal-700">{icon}</span><div><dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</dt><dd className="mt-1 break-words text-sm font-medium text-slate-800">{value}</dd></div></div>;
}
function formatDate(value: Date) { return value.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }
