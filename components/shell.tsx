import Link from 'next/link';
import { BookOpenCheck, GraduationCap, Plus, UsersRound } from 'lucide-react';

export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen lg:flex">
    <aside className="border-b border-teal-900 bg-[#103a37] text-white lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0">
      <Link href="/students" className="flex items-center gap-3 px-5 py-4 lg:px-6 lg:py-7">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-700"><GraduationCap size={23} aria-hidden="true" /></span>
        <span><strong className="block text-[15px]">Cedar Institute</strong><span className="text-xs text-teal-200/70">Student services</span></span>
      </Link>
      <nav aria-label="Main navigation" className="flex gap-2 px-4 pb-4 lg:flex-col lg:px-3">
        <Link href="/students" className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-semibold"><UsersRound size={17}/> Students</Link>
        <Link href="/students/new" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-teal-100 hover:bg-white/10"><Plus size={17}/> New admission</Link>
        <Link href="/enrollments" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-teal-100 hover:bg-white/10"><BookOpenCheck size={17}/> Enrollments</Link>
      </nav>
      <div className="mt-auto hidden p-5 lg:block"><div className="rounded-xl bg-white/5 p-4"><p className="text-xs font-bold uppercase tracking-wider text-teal-200">Enrollment desk</p><p className="mt-2 text-xs leading-5 text-teal-100/70">A calm, connected space for every learner’s next step.</p></div></div>
    </aside>
    <main className="min-w-0 flex-1 lg:ml-64"><div className="mx-auto max-w-6xl px-4 py-6 sm:px-7 sm:py-9 lg:px-10">{children}</div></main>
  </div>;
}
