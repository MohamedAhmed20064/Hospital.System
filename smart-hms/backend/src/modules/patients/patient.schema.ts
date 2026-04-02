import { z } from 'zod';

export const createPatientSchema = z.object({
  nationalId: z.string().min(1, 'National ID is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  gender: z.enum(['Male', 'Female', 'Other']),
  dob: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
  phone: z.string().min(1, 'Phone is required'),
  address: z.string().optional(),
  emergencyContact: z.string().optional(),
});

export const updatePatientSchema = createPatientSchema.partial();

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
