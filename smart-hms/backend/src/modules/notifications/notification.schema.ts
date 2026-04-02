import { z } from 'zod';

export const createNotificationSchema = z.object({
  patientId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  type: z.enum(['APPOINTMENT_REMINDER', 'LAB_RESULT', 'PRESCRIPTION', 'BILLING', 'SYSTEM', 'GENERAL']),
  channel: z.enum(['EMAIL', 'SMS', 'IN_APP']),
  title: z.string().min(1).max(200),
  body: z.string().min(1),
  metadata: z.string().optional(),
});

export const updateNotificationStatusSchema = z.object({
  status: z.enum(['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'READ']),
});

export const createTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.string().min(1),
  channel: z.enum(['EMAIL', 'SMS', 'IN_APP']),
  subject: z.string().optional(),
  body: z.string().min(1),
  active: z.boolean().optional(),
});

export const updateTemplateSchema = createTemplateSchema.partial();

export const createPreferenceSchema = z.object({
  userId: z.string().uuid(),
  channel: z.enum(['EMAIL', 'SMS', 'IN_APP']),
  enabled: z.boolean(),
});

export const sendBulkSchema = z.object({
  type: z.enum(['APPOINTMENT_REMINDER', 'LAB_RESULT', 'PRESCRIPTION', 'BILLING', 'SYSTEM', 'GENERAL']),
  channel: z.enum(['EMAIL', 'SMS', 'IN_APP']),
  title: z.string().min(1).max(200),
  body: z.string().min(1),
  patientIds: z.array(z.string().uuid()).optional(),
  userIds: z.array(z.string().uuid()).optional(),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type CreatePreferenceInput = z.infer<typeof createPreferenceSchema>;
export type SendBulkInput = z.infer<typeof sendBulkSchema>;
