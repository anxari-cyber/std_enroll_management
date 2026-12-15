-- Additive initial schema for SQLite. Safe to apply to an existing database: no data is dropped.
CREATE TABLE IF NOT EXISTS "students" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "registration_no" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "father_name" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "admission_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE'
);
CREATE UNIQUE INDEX IF NOT EXISTS "students_registration_no_key" ON "students"("registration_no");

CREATE TABLE IF NOT EXISTS "enrollments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "student_id" TEXT NOT NULL,
    "batch_id" TEXT NOT NULL,
    "course_name" TEXT NOT NULL,
    "batch_name" TEXT NOT NULL,
    "enrollment_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "drop_reason" TEXT,
    CONSTRAINT "enrollments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "enrollments_student_id_idx" ON "enrollments"("student_id");
CREATE UNIQUE INDEX IF NOT EXISTS "enrollments_student_id_batch_id_key" ON "enrollments"("student_id", "batch_id");

-- Single-row registration counter (replaces the PostgreSQL sequence). It is only ever incremented,
-- so registration numbers are never recycled, even after students are removed.
CREATE TABLE IF NOT EXISTS "registration_counter" (
    "id" INTEGER NOT NULL PRIMARY KEY,
    "value" INTEGER NOT NULL
);
INSERT OR IGNORE INTO "registration_counter" ("id", "value") VALUES (1, 0);

-- Keep the counter ahead of existing STU- numbers without altering them or moving it backwards.
UPDATE "registration_counter"
SET "value" = MAX("value", COALESCE((
  SELECT MAX(CAST(SUBSTR("registration_no", 5) AS INTEGER)) FROM "students"
  WHERE "registration_no" GLOB 'STU-[0-9]*' AND SUBSTR("registration_no", 5) NOT GLOB '*[^0-9]*'
), 0))
WHERE "id" = 1;
