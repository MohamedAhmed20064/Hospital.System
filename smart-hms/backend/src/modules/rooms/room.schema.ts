/**
 * Room Management Module — Zod Validation Schemas
 * =================================================
 * Part of the Hospital Room Management System (Module 11).
 * Validates request data for room and assignment operations.
 */

import { z } from 'zod';

// ── Room Schemas ──

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1, 'Room number is required'),
  roomType: z.enum(['STANDARD', 'ICU', 'EMERGENCY', 'ISOLATION']).default('STANDARD'),
  floor: z.number().int().min(0).default(1),
  capacity: z.number().int().min(1).default(1),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE']).default('AVAILABLE'),
});

export const updateRoomSchema = z.object({
  roomNumber: z.string().min(1).optional(),
  roomType: z.enum(['STANDARD', 'ICU', 'EMERGENCY', 'ISOLATION']).optional(),
  floor: z.number().int().min(0).optional(),
  capacity: z.number().int().min(1).optional(),
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE']).optional(),
});

export const updateRoomStatusSchema = z.object({
  status: z.enum(['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE']),
});

// ── Room Assignment Schemas ──

export const assignPatientSchema = z.object({
  patientId: z.string().uuid('Invalid patient ID'),
  roomId: z.string().uuid('Invalid room ID'),
  admissionDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date').optional(),
});

export const dischargePatientSchema = z.object({
  dischargeDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date').optional(),
  roomStatus: z.enum(['AVAILABLE', 'CLEANING']).default('CLEANING'),
});

// ── Inferred Types ──

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
export type UpdateRoomStatusInput = z.infer<typeof updateRoomStatusSchema>;
export type AssignPatientInput = z.infer<typeof assignPatientSchema>;
export type DischargePatientInput = z.infer<typeof dischargePatientSchema>;
