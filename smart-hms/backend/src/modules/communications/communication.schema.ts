import { z } from 'zod';

export const sendMessageSchema = z.object({
  patientId: z.string().uuid(),
  channel: z.enum(['EMAIL', 'SMS', 'WHATSAPP']),
  subject: z.string().optional(),
  body: z.string().min(1),
  metadata: z.string().optional(),
});

export const createMessageTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  channel: z.enum(['EMAIL', 'SMS', 'WHATSAPP']),
  subject: z.string().optional(),
  body: z.string().min(1),
  active: z.boolean().optional(),
});

export const updateMessageTemplateSchema = createMessageTemplateSchema.partial();

export const sendBulkMessageSchema = z.object({
  patientIds: z.array(z.string().uuid()).min(1),
  channel: z.enum(['EMAIL', 'SMS', 'WHATSAPP']),
  subject: z.string().optional(),
  body: z.string().min(1),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateMessageTemplateInput = z.infer<typeof createMessageTemplateSchema>;
export type UpdateMessageTemplateInput = z.infer<typeof updateMessageTemplateSchema>;
export type SendBulkMessageInput = z.infer<typeof sendBulkMessageSchema>;
