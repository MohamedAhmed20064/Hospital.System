import { z } from 'zod';

export const createIntegrationSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['INVENTORY', 'FINANCE', 'EHR', 'LAB', 'PHARMACY', 'CUSTOM']),
  endpoint: z.string().url(),
  apiKey: z.string().optional(),
  secretKey: z.string().optional(),
  config: z.string().optional(),
});

export const updateIntegrationSchema = createIntegrationSchema.partial().extend({
  status: z.enum(['ACTIVE', 'INACTIVE', 'ERROR', 'MAINTENANCE']).optional(),
});

export const createWebhookSchema = z.object({
  url: z.string().url(),
  events: z.string().min(1), // Comma-separated
  secret: z.string().optional(),
  description: z.string().optional(),
});

export const updateWebhookSchema = createWebhookSchema.partial().extend({
  active: z.boolean().optional(),
});

export const triggerSyncSchema = z.object({
  integrationId: z.string().uuid(),
  direction: z.enum(['INBOUND', 'OUTBOUND', 'BIDIRECTIONAL']),
  entity: z.string().min(1),
});

export type CreateIntegrationInput = z.infer<typeof createIntegrationSchema>;
export type UpdateIntegrationInput = z.infer<typeof updateIntegrationSchema>;
export type CreateWebhookInput = z.infer<typeof createWebhookSchema>;
export type UpdateWebhookInput = z.infer<typeof updateWebhookSchema>;
export type TriggerSyncInput = z.infer<typeof triggerSyncSchema>;
