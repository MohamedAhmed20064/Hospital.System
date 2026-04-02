import { z } from 'zod';

export const createReportSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  appointmentId: z.string().uuid('Invalid appointment ID').optional(),
  type: z.enum(['LAB', 'RADIOLOGY', 'NOTE']),
  title: z.string().min(1, 'Title is required'),
  fileUrl: z.string().url('Invalid file URL').optional(),
  contentText: z.string().optional(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;
