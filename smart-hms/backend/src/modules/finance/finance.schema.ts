import { z } from 'zod';

// ── Invoice ───────────────────────────────────────────

export const createInvoiceSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  appointmentId: z.string().uuid('Invalid appointment ID').optional(),
  dueDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date').optional(),
  notes: z.string().optional(),
  tax: z.number().min(0).optional().default(0),
  discount: z.number().min(0).optional().default(0),
  items: z.array(z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().int().min(1).default(1),
    unitPrice: z.number().min(0, 'Unit price must be non-negative'),
  })).min(1, 'At least one item is required'),
});

export const updateInvoiceSchema = z.object({
  status: z.enum(['DRAFT', 'ISSUED', 'PAID', 'PARTIALLY_PAID', 'OVERDUE', 'CANCELLED', 'REFUNDED']).optional(),
  dueDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date').optional(),
  notes: z.string().optional(),
  tax: z.number().min(0).optional(),
  discount: z.number().min(0).optional(),
});

// ── Payment ───────────────────────────────────────────

export const createPaymentSchema = z.object({
  invoiceId: z.string().uuid('Invalid invoice ID'),
  amount: z.number().positive('Amount must be positive'),
  method: z.enum(['CASH', 'CARD', 'INSURANCE', 'BANK_TRANSFER']),
  reference: z.string().optional(),
});

export const updatePaymentStatusSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED']),
});

// ── Insurance Claim ───────────────────────────────────

export const createInsuranceClaimSchema = z.object({
  invoiceId: z.string().uuid('Invalid invoice ID'),
  insuranceProvider: z.string().min(1, 'Provider is required'),
  policyNumber: z.string().min(1, 'Policy number is required'),
  claimAmount: z.number().positive('Claim amount must be positive'),
  notes: z.string().optional(),
});

export const updateInsuranceClaimSchema = z.object({
  status: z.enum(['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DENIED', 'PAID']).optional(),
  approvedAmount: z.number().min(0).optional(),
  notes: z.string().optional(),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type CreateInsuranceClaimInput = z.infer<typeof createInsuranceClaimSchema>;
export type UpdateInsuranceClaimInput = z.infer<typeof updateInsuranceClaimSchema>;
