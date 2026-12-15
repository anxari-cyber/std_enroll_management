# Agent notes

## Stack
- Next.js 14 App Router with React 18 and TypeScript.
- SQLite via Prisma, fixed to the local file `prisma/dev.db` (`url = "file:./dev.db"` in `prisma/schema.prisma`; no `DATABASE_URL` or `.env` needed); Tailwind CSS and lucide-react.
- Zod validates API input.

## Conventions
- `app/` contains routes, layouts, and API handlers; `components/` contains reusable UI.
- `lib/` contains Prisma access and validation.
- Keep database writes on the server and return plain, useful validation errors.
- Use teal `#059B8A` for the interface; shared utility classes live in `app/globals.css`; keep forms responsive and labeled.
- Registration IDs come from the single-row `registration_counter` table (`nextRegistration` in `lib/seed.ts`), incremented inside the admission transaction; never recycle them or move the counter backwards.
- SQLite has no `mode: 'insensitive'`; Prisma `contains` already matches ASCII case-insensitively.

## Run
- Install: `npm install`
- Apply additive schema: `npx prisma db execute --file prisma/migrations/20260601000000_student_enrollment_foundation/migration.sql --schema prisma/schema.prisma`
- Development: `npm run dev` (its `predev` step regenerates Prisma Client and applies the additive schema; `npm start` applies the schema too)
- Generate Prisma Client: `npm run db:generate`
- Seed missing sample data: `npm run db:seed`
- Production build: `npm run build`

## Decisions
- No authentication, per project scope.
- SQL setup uses additive `CREATE ... IF NOT EXISTS` statements; never reset or drop the database.
- Seed only when there are no student records, preserving existing records.
- `nextRegistration` creates the counter row if it is missing (e.g. after `prisma db push`), starting past the highest existing STU- number.
- Optional enrollment is inserted atomically with admission; the database enforces unique student/batch pairs.

- Enrollment lifecycle updates are handled by `app/api/enrollments/[id]/route.ts`; only ACTIVE records may transition to COMPLETED or DROPPED, and drops require a trimmed non-empty reason.
- Student profiles live under `app/students/[id]/`; enrollment lifecycle controls are in `components/enrollment-actions.tsx`, and adding an enrollment uses `components/enroll-student.tsx` plus `app/api/students/[id]/enrollments/route.ts`.
- Student directory search and status filters are query parameters on `app/students/page.tsx`; the all-enrollments filtered list is `app/enrollments/page.tsx`.
