import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ensureSeeded, nextRegistration } from '@/lib/seed';
import { admissionSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export async function GET() {
  try {
    await ensureSeeded();
    const [students, total, activeEnrollments] = await Promise.all([
      db.student.findMany({ include: { _count: { select: { enrollments: true } } }, orderBy: { admissionDate: 'desc' } }),
      db.student.count(), db.enrollment.count({ where: { status: 'ACTIVE' } }),
    ]);
    return NextResponse.json({ students, total, activeEnrollments });
  } catch (error) {
    console.error('Student list unavailable', error);
    return NextResponse.json({ error: 'Student records are unavailable. Apply the database schema described in the README.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const parsed = admissionSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the admission details.' }, { status: 400 });
    const data = parsed.data;
    const result = await db.$transaction(async (tx) => {
      const registrationNo = await nextRegistration(tx);
      return tx.student.create({ data: {
        registrationNo, name: data.name, fatherName: data.fatherName, gender: data.gender,
        phone: data.phone, email: data.email, address: data.address,
        admissionDate: new Date(`${data.admissionDate}T12:00:00.000Z`),
        ...(data.firstEnrollment?.courseName ? { enrollments: { create: {
          courseName: data.firstEnrollment.courseName, batchId: data.firstEnrollment.batchId,
          batchName: data.firstEnrollment.batchName,
          enrollmentDate: data.firstEnrollment.enrollmentDate ? new Date(`${data.firstEnrollment.enrollmentDate}T12:00:00.000Z`) : new Date(),
        } } } : {}),
      }, include: { enrollments: true } });
    });
    return NextResponse.json({ student: result }, { status: 201 });
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === 'P2002') return NextResponse.json({ error: 'That batch is already associated with this student, or a record conflicts with existing data.' }, { status: 409 });
    console.error('Student admission failed', error);
    return NextResponse.json({ error: 'Unable to save admission. Check database configuration and the entered details.' }, { status: 503 });
  }
}
