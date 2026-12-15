# Student enrollment

A small, responsive admissions module for training institute staff, built with Next.js, TypeScript, Prisma, and a local SQLite database. No login is included.

## Setup

1. No configuration is needed: data is stored in a local SQLite file, `prisma/dev.db`, created by step 3.
2. Install packages and generate Prisma Client: `npm install` then `npm run db:generate`.
3. Apply the additive schema once: `npx prisma db execute --file prisma/migrations/20260601000000_student_enrollment_foundation/migration.sql --schema prisma/schema.prisma`. This creates the database file, tables, and a single-row registration counter only if missing, and moves the counter past existing `STU-` numbers. It never resets or drops data.
4. Seed examples only if the students table is empty: `npm run db:seed`.
5. Start with `npm run dev` (it regenerates Prisma Client and applies the schema first, so steps 2–3 also happen automatically); use `npm run build` and `npm start` for production.

The student directory supports search by name, registration number, phone, and email, plus student-status filters and summary counts for total students and active enrollments. The all-enrollments page can be filtered by course, batch, and enrollment status. Open a student from the directory to view their details and history, add an enrollment, mark active enrollments completed, or drop them with a required reason. Database uniqueness prevents duplicate enrollment of one student in the same batch. Sample data is created only when the students table contains no rows.

The app never resets or drops database data. Seed records are created only when no students exist; the registration counter only ever increases, so numbers are never reused.
