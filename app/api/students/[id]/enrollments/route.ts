import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
const schema = z.object({
  courseName: z.string().trim().min(1).max(120),
  batchId: z.string().trim().min(1).max(80),
  batchName: z.string().trim().min(1).max(120),
  enrollmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export async function POST(request: Request, { params }: { params: { id: string } }) {
  let parsed;
  try { parsed = schema.safeParse(await request.json()); }
  catch { return NextResponse.json({ error: 'Provide complete course and batch details.' }, { status: 400 }); }
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Check the enrollment details.' }, { status: 400 });
  try {
    const exists = await db.student.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    const data = parsed.data;
    const enrollment = await db.enrollment.create({ data: {
      studentId: params.id, courseName: data.courseName, batchId: data.batchId,
      batchName: data.batchName,
      ...(data.enrollmentDate ? { enrollmentDate: new Date(`${data.enrollmentDate}T12:00:00.000Z`) } : {}),
    } });
    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string })?.code === 'P2002') return NextResponse.json({ error: 'This student is already enrolled in that batch.' }, { status: 409 });
    console.error('Enrollment creation failed', error);
    return NextResponse.json({ error: 'Unable to save this enrollment right now.' }, { status: 503 });
  }
}
