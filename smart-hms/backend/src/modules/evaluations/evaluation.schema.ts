import { z } from 'zod';

// ── Doctor Review (patient → doctor) ──────────────────

export const createDoctorReviewSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  doctorId: z.string().uuid('Invalid doctor ID'),
  appointmentId: z.string().uuid('Invalid appointment ID').optional(),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().optional(),
  isAnonymous: z.boolean().optional().default(false),
});

export const updateDoctorReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
});

// ── Peer Review (doctor → doctor) ─────────────────────

export const createPeerReviewSchema = z.object({
  reviewerId: z.string().uuid('Invalid reviewer ID'),
  reviewedDoctorId: z.string().uuid('Invalid reviewed doctor ID'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().optional(),
  period: z.string().min(1, 'Period is required'), // e.g., "2026-Q1"
});

// ── Performance query params ──────────────────────────

export const performanceQuerySchema = z.object({
  doctorId: z.string().uuid('Invalid doctor ID'),
  metricType: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']).optional(),
});

export type CreateDoctorReviewInput = z.infer<typeof createDoctorReviewSchema>;
export type UpdateDoctorReviewInput = z.infer<typeof updateDoctorReviewSchema>;
export type CreatePeerReviewInput = z.infer<typeof createPeerReviewSchema>;
