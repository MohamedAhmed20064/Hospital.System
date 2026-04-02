import { z } from 'zod';

export const logAccessSchema = z.object({
  action: z.enum(['LOGIN', 'LOGOUT', 'VIEW', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'PRINT']),
  resource: z.string().min(1),
  resourceId: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  metadata: z.string().optional(),
});

export const createRoomSchema = z.object({
  name: z.string().min(1).max(200),
  roomNumber: z.string().min(1).max(50),
  type: z.enum(['CONSULTATION', 'SURGERY', 'WARD', 'LABORATORY', 'PHARMACY', 'STORAGE', 'SERVER_ROOM']),
  floor: z.string().optional(),
  building: z.string().optional(),
  restricted: z.boolean().optional(),
});

export const updateRoomSchema = createRoomSchema.partial().extend({
  active: z.boolean().optional(),
});

export const recordRoomAccessSchema = z.object({
  employeeId: z.string().uuid(),
  roomId: z.string().uuid(),
  accessType: z.enum(['ENTRY', 'EXIT']),
  authorized: z.boolean().optional(),
});

export type LogAccessInput = z.infer<typeof logAccessSchema>;
export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type RecordRoomAccessInput = z.infer<typeof recordRoomAccessSchema>;
