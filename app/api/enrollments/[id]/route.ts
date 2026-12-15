import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
const updateSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('COMPLETED') }),
  z.object({ status: z.literal('DROPPED'), reason: z.string().trim().min(1, 'Enter a reason before dropping this enrollment.').max(500, 'Drop reason must be 500 characters or fewer.') }),
]);

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  let parsed;
  try {
    parsed = updateSchema.safeParse(await request.json());
  } catch {
    return NextResponse.json({ error: 'Provide a valid enrollment update.' }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the enrollment update.' }, { status: 400 });
  }

  try {
    const result = await db.enrollment.updateMany({
      where: { id: params.id, status: 'ACTIVE' },
      data: parsed.data.status === 'DROPPED'
        ? { status: 'DROPPED', dropReason: parsed.data.reason }
        : { status: 'COMPLETED' },
    });
    if (!result.count) {
      const exists = await db.enrollment.findUnique({ where: { id: params.id }, select: { id: true } });
      return NextResponse.json({ error: exists ? 'Only active enrollments can be updated.' : 'Enrollment not found.' }, { status: exists ? 409 : 404 });
    }
    const enrollment = await db.enrollment.findUnique({ where: { id: params.id } });
    return NextResponse.json({ enrollment });
  } catch (error) {
    console.error('Enrollment update failed', error);
    return NextResponse.json({ error: 'Unable to update this enrollment right now.' }, { status: 503 });
  }
}
