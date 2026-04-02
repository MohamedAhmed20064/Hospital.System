import { z } from 'zod';

export const createPrescriptionSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  doctorId: z.string().uuid('Invalid doctor ID'),
  appointmentId: z.string().uuid('Invalid appointment ID').optional(),
  notes: z.string().optional(),
  medications: z
    .array(
      z.object({
        drugName: z.string().min(1, 'Drug name is required'),
        dosage: z.string().min(1, 'Dosage is required'),
        frequency: z.string().min(1, 'Frequency is required'),
        duration: z.string().min(1, 'Duration is required'),
      }),
    )
    .min(1, 'At least one medication is required'),
});

export type CreatePrescriptionInput = z.infer<typeof createPrescriptionSchema>;
