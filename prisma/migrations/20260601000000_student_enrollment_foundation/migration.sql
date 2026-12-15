-- Additive initial schema. Safe to apply to an existing database: no data is dropped.
CREATE SEQUENCE IF NOT EXISTS student_registration_seq START WITH 1 INCREMENT BY 1 NO CYCLE;

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  registration_no TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  gender TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  admission_date TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  batch_id TEXT NOT NULL,
  course_name TEXT NOT NULL,
  batch_name TEXT NOT NULL,
  enrollment_date TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  drop_reason TEXT,
  CONSTRAINT enrollments_student_id_batch_id_key UNIQUE (student_id, batch_id)
);
CREATE INDEX IF NOT EXISTS enrollments_student_id_idx ON enrollments(student_id);

-- Ensure a sequence is ahead of existing registration numbers without altering them.
SELECT setval('student_registration_seq', GREATEST(
  COALESCE((SELECT MAX(SUBSTRING(registration_no FROM '^STU-([0-9]+)$')::BIGINT) FROM students), 0), 1
), EXISTS (SELECT 1 FROM students WHERE registration_no ~ '^STU-[0-9]+$'));
