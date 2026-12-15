import { z } from 'zod';

const phone = z.string().trim().min(7, 'Enter a valid phone number.').max(24).regex(/^\+?[0-9().\-\s]+$/, 'Enter a valid phone number.');
const email = z.string().trim().email('Enter a valid email address.').max(254);
const date = z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/, 'Enter a valid date.').refine((value) => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Enter a valid date.');
export const admissionSchema = z.object({
  name: z.string().trim().min(2, 'Enter the student’s name.').max(120),
  fatherName: z.string().trim().min(2, 'Enter the father or guardian’s name.').max(120),
  gender: z.enum(['Female', 'Male', 'Other']),
  phone,
  email,
  address: z.string().trim().min(4, 'Enter a complete address.').max(500),
  admissionDate: date,
  firstEnrollment: z.object({
    courseName: z.string().trim().max(120),
    batchId: z.string().trim().max(80),
    batchName: z.string().trim().max(120),
    enrollmentDate: date.optional(),
  }).optional(),
}).superRefine((data, ctx) => {
  const e = data.firstEnrollment;
  if (e && ([e.courseName, e.batchId, e.batchName].some(Boolean)) && ![e.courseName, e.batchId, e.batchName].every(Boolean)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Complete the course, batch ID, and batch name to add the first enrollment.', path: ['firstEnrollment'] });
  }
});
