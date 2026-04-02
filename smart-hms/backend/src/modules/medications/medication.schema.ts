import { z } from 'zod';

export const createMedicationSchema = z.object({
  name: z.string().min(1).max(200),
  genericName: z.string().optional(),
  form: z.enum(['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'INHALER', 'DROPS', 'OTHER']),
  strength: z.string().optional(),
  manufacturer: z.string().optional(),
  description: z.string().optional(),
  sideEffects: z.string().optional(),
});

export const updateMedicationSchema = createMedicationSchema.partial().extend({
  active: z.boolean().optional(),
});

export const createPrescriptionSchema = z.object({
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  appointmentId: z.string().uuid().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    medicationId: z.string().uuid(),
    dosage: z.string().min(1),
    frequency: z.enum(['ONCE_DAILY', 'TWICE_DAILY', 'THREE_TIMES_DAILY', 'FOUR_TIMES_DAILY', 'AS_NEEDED', 'CUSTOM']),
    duration: z.string().optional(),
    instructions: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })).min(1),
});

export const updatePrescriptionStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELLED']),
});

export const recordAdherenceSchema = z.object({
  prescriptionItemId: z.string().uuid(),
  patientId: z.string().uuid(),
  scheduledAt: z.string(),
  status: z.enum(['TAKEN', 'MISSED', 'SKIPPED', 'LATE']),
  takenAt: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateMedicationInput = z.infer<typeof createMedicationSchema>;
export type UpdateMedicationInput = z.infer<typeof updateMedicationSchema>;
export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
export type RecordAdherenceInput = z.infer<typeof recordAdherenceSchema>;
