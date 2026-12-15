import type { Prisma } from '@prisma/client';
import { db } from './db';

const samples = [
  ['Aarav Sharma','Rakesh Sharma','Male','+1 555 0101','aarav@example.test','12 Cedar Lane','Web Development','WD-24-A','Frontend Foundations'],
  ['Maya Patel','Kiran Patel','Female','+1 555 0102','maya@example.test','8 Maple Street','Graphic Design','GD-24-B','Visual Design Studio'],
  ['Noah Williams','Ethan Williams','Male','+1 555 0103','noah@example.test','45 Hill Road','Data Analytics','DA-24-A','Analytics Essentials'],
  ['Sofia Chen','David Chen','Female','+1 555 0104','sofia@example.test','27 River View','Digital Marketing','DM-24-C','Growth Marketing'],
  ['Liam Johnson','Michael Johnson','Male','+1 555 0105','liam@example.test','19 Oak Avenue','Web Development','WD-24-B','Full-stack Launchpad'],
  ['Amara Okafor','Chidi Okafor','Female','+1 555 0106','amara@example.test','3 Park Crescent','UX Design','UX-24-A','Product Experience'],
  ['Ethan Brown','James Brown','Male','+1 555 0107','ethan@example.test','62 Garden Walk','Data Analytics','DA-24-B','Business Intelligence'],
  ['Isabella Garcia','Luis Garcia','Female','+1 555 0108','isabella@example.test','11 Lake Drive','Digital Marketing','DM-24-A','Content & Campaigns'],
  ['Mason Lee','Daniel Lee','Male','+1 555 0109','mason@example.test','90 Pine Street','Graphic Design','GD-24-A','Brand Design Lab'],
  ['Zara Ahmed','Omar Ahmed','Female','+1 555 0110','zara@example.test','6 Meadow Close','UX Design','UX-24-B','Research to Prototype'],
] as const;

type Tx = Prisma.TransactionClient;

// Fast path skips the write lock once data exists. Otherwise the counter write below takes SQLite's
// write lock before the count is re-checked, so concurrent requests cannot seed twice.
export async function ensureSeeded() {
  if (await db.student.count() !== 0) return;
  await db.$transaction(async (tx) => {
    await ensureCounter(tx);
    await tx.registrationCounter.update({ where: { id: 1 }, data: { value: { increment: 0 } } });
    if (await tx.student.count() !== 0) return;
    for (const [name, fatherName, gender, phone, email, address, courseName, batchId, batchName] of samples) {
      const registrationNo = await nextRegistration(tx);
      await tx.student.create({ data: {
        registrationNo, name, fatherName, gender, phone, email, address,
        admissionDate: new Date(),
        enrollments: { create: { batchId, courseName, batchName, enrollmentDate: new Date() } },
      } });
    }
  });
}

// Creates the counter row if setup skipped it (for example `prisma db push`), starting past existing
// STU- numbers so none are reused. Does nothing when the row exists, so the counter never moves back.
async function ensureCounter(tx: Tx) {
  await tx.$executeRaw`INSERT OR IGNORE INTO registration_counter (id, value)
    SELECT 1, COALESCE(MAX(CAST(SUBSTR(registration_no, 5) AS INTEGER)), 0) FROM students
    WHERE registration_no GLOB 'STU-[0-9]*' AND SUBSTR(registration_no, 5) NOT GLOB '*[^0-9]*'`;
}

// Atomic increment of the single-row counter; call inside the transaction that creates the student.
export async function nextRegistration(tx: Tx) {
  await ensureCounter(tx);
  const { value } = await tx.registrationCounter.update({ where: { id: 1 }, data: { value: { increment: 1 } } });
  return `STU-${String(value).padStart(4, '0')}`;
}
