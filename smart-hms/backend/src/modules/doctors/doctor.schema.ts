import { z } from 'zod';

export const createDoctorSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  specialty: z.string().min(2, 'Specialty is required'),
  phone: z.string().min(1, 'Phone is required'),
  active: z.boolean().optional().default(true),
});

export const updateDoctorSchema = createDoctorSchema.partial();

export const createShiftSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time format must be HH:mm'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time format must be HH:mm'),
});

export const assignShiftsSchema = z.object({
  shifts: z.array(createShiftSchema).min(1, 'At least one shift required'),
});

export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorInput = z.infer<typeof updateDoctorSchema>;
export type AssignShiftsInput = z.infer<typeof assignShiftsSchema>;
