/**
 * Pharmacy Module — Zod Schemas
 * =============================
 * Validation schemas for drug inventory and dispensing operations.
 * Part of Pharmacy Management System (Module 12).
 */
import { z } from 'zod';

// ── Drug Schemas ──

export const createDrugSchema = z.object({
  name: z.string().min(1, 'Drug name is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  stockQuantity: z.number().int().min(0).default(0),
  price: z.number().min(0).default(0),
  expiryDate: z.string().optional(), // ISO date string
  manufacturer: z.string().optional(),
});

export const updateDrugSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  description: z.string().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  price: z.number().min(0).optional(),
  expiryDate: z.string().optional(),
  manufacturer: z.string().optional(),
});

export const restockDrugSchema = z.object({
  quantity: z.number().int().min(1, 'Restock quantity must be at least 1'),
});

// ── Pharmacy Prescription Schemas ──

export const createPharmacyPrescriptionSchema = z.object({
  patientId: z.string().min(1, 'Patient ID is required'),
  doctorId: z.string().min(1, 'Doctor ID is required'),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        drugId: z.string().min(1, 'Drug ID is required'),
        dosage: z.string().min(1, 'Dosage is required'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      }),
    )
    .min(1, 'At least one drug item is required'),
});

export type CreateDrugInput = z.infer<typeof createDrugSchema>;
export type UpdateDrugInput = z.infer<typeof updateDrugSchema>;
export type RestockDrugInput = z.infer<typeof restockDrugSchema>;
export type CreatePharmacyPrescriptionInput = z.infer<typeof createPharmacyPrescriptionSchema>;
