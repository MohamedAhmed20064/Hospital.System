import { z } from 'zod';

export const createEmployeeSchema = z.object({
  userId: z.string().uuid().optional(),
  employeeNumber: z.string().min(1).max(50),
  name: z.string().min(1).max(200),
  department: z.string().min(1),
  position: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  hireDate: z.string(),
});

export const updateEmployeeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  department: z.string().optional(),
  position: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  employmentStatus: z.enum(['ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED']).optional(),
  terminationDate: z.string().optional(),
});

export const recordAttendanceSchema = z.object({
  employeeId: z.string().uuid(),
  date: z.string(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'ON_LEAVE']),
  notes: z.string().optional(),
});

export const createShiftSchema = z.object({
  employeeId: z.string().uuid(),
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
export type RecordAttendanceInput = z.infer<typeof recordAttendanceSchema>;
export type CreateShiftInput = z.infer<typeof createShiftSchema>;
