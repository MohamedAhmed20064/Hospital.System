import { z } from 'zod';

// ── Supplier ──────────────────────────────────────────

export const createSupplierSchema = z.object({
  name: z.string().min(2, 'Supplier name is required'),
  contactPerson: z.string().optional(),
  email: z.string().email('Invalid email').optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const updateSupplierSchema = createSupplierSchema.partial();

// ── Inventory Item ────────────────────────────────────

export const createInventoryItemSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(2, 'Name is required'),
  category: z.enum(['MEDICATION', 'EQUIPMENT', 'SUPPLY', 'CONSUMABLE']),
  description: z.string().optional(),
  unit: z.string().min(1, 'Unit is required'),
  reorderThreshold: z.number().int().min(0).optional().default(10),
  supplierId: z.string().uuid('Invalid supplier ID').optional(),
  medicationId: z.string().uuid('Invalid medication ID').optional(),
});

export const updateInventoryItemSchema = createInventoryItemSchema.partial().omit({ sku: true });

// ── Stock Batch ───────────────────────────────────────

export const createStockBatchSchema = z.object({
  itemId: z.string().uuid('Invalid item ID'),
  batchNumber: z.string().optional(),
  quantity: z.number().int().min(0, 'Quantity must be non-negative'),
  location: z.string().optional(),
  expiryDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date').optional(),
});

export const updateStockBatchSchema = z.object({
  quantity: z.number().int().min(0).optional(),
  location: z.string().optional(),
});

// ── Inventory Transaction ─────────────────────────────

export const createTransactionSchema = z.object({
  itemId: z.string().uuid('Invalid item ID'),
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT', 'RETURN', 'EXPIRED']),
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
  reason: z.string().optional(),
  reference: z.string().optional(),
});

// ── Purchase Order ────────────────────────────────────

export const createPurchaseOrderSchema = z.object({
  supplierId: z.string().uuid('Invalid supplier ID'),
  notes: z.string().optional(),
  items: z.array(z.object({
    itemId: z.string().uuid('Invalid item ID'),
    quantity: z.number().int().min(1),
    unitPrice: z.number().min(0),
  })).min(1, 'At least one item is required'),
});

export const updatePurchaseOrderStatusSchema = z.object({
  status: z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'RECEIVED', 'CANCELLED']),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type CreateInventoryItemInput = z.infer<typeof createInventoryItemSchema>;
export type UpdateInventoryItemInput = z.infer<typeof updateInventoryItemSchema>;
export type CreateStockBatchInput = z.infer<typeof createStockBatchSchema>;
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type CreatePurchaseOrderInput = z.infer<typeof createPurchaseOrderSchema>;
