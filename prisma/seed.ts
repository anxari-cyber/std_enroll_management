import { ensureSeeded } from '../lib/seed';

ensureSeeded()
  .then(() => console.log('Sample students added only if the students table was empty.'))
  .catch((error) => { console.error('Unable to seed sample students.', error); process.exitCode = 1; })
  .finally(async () => { const { db } = await import('../lib/db'); await db.$disconnect(); });
