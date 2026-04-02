import { z } from 'zod';

export const snapshotQuerySchema = z.object({
  type: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']).optional(),
  category: z.enum(['hospital_kpi', 'patient_flow', 'doctor_performance', 'revenue']).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export const recordFlowSchema = z.object({
  patientId: z.string().uuid(),
  department: z.string().min(1),
  action: z.enum(['CHECKIN', 'CHECKOUT', 'TRANSFER', 'WAITING']),
  waitTimeMin: z.number().int().min(0).optional(),
  notes: z.string().optional(),
});

export type SnapshotQuery = z.infer<typeof snapshotQuerySchema>;
export type RecordFlowInput = z.infer<typeof recordFlowSchema>;
