import { z } from 'zod';

export const createAppointmentSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  doctorId: z.string().uuid('Invalid doctor ID'),
  startAt: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid start date'),
  endAt: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid end date'),
  reason: z.string().optional(),
});

export const updateAppointmentSchema = z.object({
  status: z.enum(['SCHEDULED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']).optional(),
  reason: z.string().optional(),
  startAt: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid start date').optional(),
  endAt: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid end date').optional(),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
