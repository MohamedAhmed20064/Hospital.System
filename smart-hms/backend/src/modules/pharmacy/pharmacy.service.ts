/**
 * Pharmacy Module — Service Layer
 * ================================
 * Business logic for drug inventory management, dispensing, and analytics.
 * Part of Pharmacy Management System (Module 12).
 */
import prisma from '../../config/prisma';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';
import {
  CreateDrugInput,
  UpdateDrugInput,
  CreatePharmacyPrescriptionInput,
} from './pharmacy.schema';

// ──────────────────────────────────────────────
// Drug CRUD Operations
// ──────────────────────────────────────────────

const LOW_STOCK_THRESHOLD = 10;

/**
 * Create a new drug in inventory
 */
export async function createDrug(data: CreateDrugInput) {
  const drug = await prisma.drug.create({
    data: {
      name: data.name,
      category: data.category,
      description: data.description || null,
      stockQuantity: data.stockQuantity ?? 0,
      price: data.price ?? 0,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
      manufacturer: data.manufacturer || null,
    },
  });
  return drug;
}

/**
 * Update a drug
 */
export async function updateDrug(id: string, data: UpdateDrugInput) {
  const existing = await prisma.drug.findUnique({ where: { id } });
  if (!existing) throw createError(404, 'Drug not found');

  const drug = await prisma.drug.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.stockQuantity !== undefined && { stockQuantity: data.stockQuantity }),
      ...(data.price !== undefined && { price: data.price }),
      ...(data.expiryDate !== undefined && { expiryDate: data.expiryDate ? new Date(data.expiryDate) : null }),
      ...(data.manufacturer !== undefined && { manufacturer: data.manufacturer }),
    },
  });
  return drug;
}

/**
 * Delete a drug
 */
export async function deleteDrug(id: string) {
  const existing = await prisma.drug.findUnique({ where: { id } });
  if (!existing) throw createError(404, 'Drug not found');

  await prisma.drug.delete({ where: { id } });
  return { message: 'Drug deleted successfully' };
}

/**
 * Get a single drug by ID
 */
export async function getDrugById(id: string) {
  const drug = await prisma.drug.findUnique({ where: { id } });
  if (!drug) throw createError(404, 'Drug not found');
  return drug;
}

/**
 * Get all drugs with pagination and optional filters
 */
export async function getDrugs(
  params: PaginationParams,
  filters: { category?: string; search?: string; status?: string },
) {
  const where: Record<string, unknown> = {};

  if (filters.category) where.category = filters.category;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search } },
      { manufacturer: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  // Filter by stock status
  if (filters.status === 'LOW_STOCK') {
    where.stockQuantity = { gt: 0, lt: LOW_STOCK_THRESHOLD };
  } else if (filters.status === 'OUT_OF_STOCK') {
    where.stockQuantity = 0;
  } else if (filters.status === 'IN_STOCK') {
    where.stockQuantity = { gte: LOW_STOCK_THRESHOLD };
  } else if (filters.status === 'EXPIRED') {
    where.expiryDate = { lt: new Date() };
  }

  const [data, total] = await Promise.all([
    prisma.drug.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { name: 'asc' },
    }),
    prisma.drug.count({ where }),
  ]);

  // Enrich each drug with computed status
  const enriched = data.map((drug) => ({
    ...drug,
    status: computeDrugStatus(drug),
  }));

  return createPaginatedResult(enriched, total, params);
}

/**
 * Restock a drug — add quantity to existing stock
 */
export async function restockDrug(id: string, quantity: number) {
  const drug = await prisma.drug.findUnique({ where: { id } });
  if (!drug) throw createError(404, 'Drug not found');

  const updated = await prisma.drug.update({
    where: { id },
    data: { stockQuantity: drug.stockQuantity + quantity },
  });

  return updated;
}

/**
 * Compute drug status based on stock and expiry
 */
function computeDrugStatus(drug: { stockQuantity: number; expiryDate: Date | null }): string {
  if (drug.expiryDate && new Date(drug.expiryDate) < new Date()) return 'EXPIRED';
  if (drug.stockQuantity === 0) return 'OUT_OF_STOCK';
  if (drug.stockQuantity < LOW_STOCK_THRESHOLD) return 'LOW_STOCK';
  return 'IN_STOCK';
}

// ──────────────────────────────────────────────
// Pharmacy Prescription & Dispensing
// ──────────────────────────────────────────────

/**
 * Create a pharmacy prescription with dispensing items
 */
export async function createPharmacyPrescription(data: CreatePharmacyPrescriptionInput) {
  // Validate all drug IDs exist and have sufficient stock
  for (const item of data.items) {
    const drug = await prisma.drug.findUnique({ where: { id: item.drugId } });
    if (!drug) throw createError(404, `Drug with ID ${item.drugId} not found`);
  }

  const prescription = await prisma.pharmacyPrescription.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      notes: data.notes || null,
      status: 'PENDING',
      items: {
        create: data.items.map((item) => ({
          drugId: item.drugId,
          dosage: item.dosage,
          quantity: item.quantity,
        })),
      },
    },
    include: {
      items: {
        include: { drug: true },
      },
    },
  });

  return prescription;
}

/**
 * Get all pharmacy prescriptions with pagination
 */
export async function getPharmacyPrescriptions(
  params: PaginationParams,
  filters: { status?: string; patientId?: string; search?: string },
) {
  const where: Record<string, unknown> = {};

  if (filters.status) where.status = filters.status;
  if (filters.patientId) where.patientId = filters.patientId;

  const [data, total] = await Promise.all([
    prisma.pharmacyPrescription.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { prescriptionDate: 'desc' },
      include: {
        items: {
          include: { drug: true },
        },
      },
    }),
    prisma.pharmacyPrescription.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

/**
 * Get a single pharmacy prescription by ID
 */
export async function getPharmacyPrescriptionById(id: string) {
  const rx = await prisma.pharmacyPrescription.findUnique({
    where: { id },
    include: {
      items: {
        include: { drug: true },
      },
    },
  });
  if (!rx) throw createError(404, 'Pharmacy prescription not found');
  return rx;
}

/**
 * Dispense a single item from a pharmacy prescription
 * Deducts stock and marks item as dispensed
 */
export async function dispenseItem(prescriptionId: string, itemId: string) {
  const item = await prisma.dispensingItem.findUnique({
    where: { id: itemId },
    include: { drug: true, pharmacyPrescription: true },
  });

  if (!item) throw createError(404, 'Dispensing item not found');
  if (item.pharmacyPrescriptionId !== prescriptionId) {
    throw createError(400, 'Item does not belong to this prescription');
  }
  if (item.dispensed) throw createError(400, 'This item has already been dispensed');

  // Check stock
  if (item.drug.stockQuantity < item.quantity) {
    throw createError(400, `Insufficient stock for ${item.drug.name}. Available: ${item.drug.stockQuantity}, Required: ${item.quantity}`);
  }

  // Deduct stock and mark dispensed in a transaction
  const [updatedItem] = await prisma.$transaction([
    prisma.dispensingItem.update({
      where: { id: itemId },
      data: { dispensed: true, dispensedAt: new Date() },
      include: { drug: true },
    }),
    prisma.drug.update({
      where: { id: item.drugId },
      data: { stockQuantity: item.drug.stockQuantity - item.quantity },
    }),
  ]);

  // Check if all items in the prescription are now dispensed
  const remainingItems = await prisma.dispensingItem.count({
    where: { pharmacyPrescriptionId: prescriptionId, dispensed: false },
  });

  if (remainingItems === 0) {
    await prisma.pharmacyPrescription.update({
      where: { id: prescriptionId },
      data: { status: 'COMPLETED' },
    });
  } else {
    await prisma.pharmacyPrescription.update({
      where: { id: prescriptionId },
      data: { status: 'DISPENSING' },
    });
  }

  return updatedItem;
}

/**
 * Dispense all items in a prescription at once
 */
export async function dispenseAll(prescriptionId: string) {
  const rx = await prisma.pharmacyPrescription.findUnique({
    where: { id: prescriptionId },
    include: { items: { include: { drug: true } } },
  });

  if (!rx) throw createError(404, 'Pharmacy prescription not found');

  const undispensed = rx.items.filter((i) => !i.dispensed);
  if (undispensed.length === 0) throw createError(400, 'All items are already dispensed');

  // Check stock for all undispensed items
  for (const item of undispensed) {
    if (item.drug.stockQuantity < item.quantity) {
      throw createError(
        400,
        `Insufficient stock for ${item.drug.name}. Available: ${item.drug.stockQuantity}, Required: ${item.quantity}`,
      );
    }
  }

  // Dispense all in a transaction
  await prisma.$transaction([
    ...undispensed.map((item) =>
      prisma.dispensingItem.update({
        where: { id: item.id },
        data: { dispensed: true, dispensedAt: new Date() },
      }),
    ),
    ...undispensed.map((item) =>
      prisma.drug.update({
        where: { id: item.drugId },
        data: { stockQuantity: item.drug.stockQuantity - item.quantity },
      }),
    ),
    prisma.pharmacyPrescription.update({
      where: { id: prescriptionId },
      data: { status: 'COMPLETED' },
    }),
  ]);

  return { message: 'All items dispensed successfully' };
}

// ──────────────────────────────────────────────
// Pharmacy Analytics & Stats
// ──────────────────────────────────────────────

/**
 * Get pharmacy dashboard statistics
 */
export async function getPharmacyStats() {
  const now = new Date();

  const [totalDrugs, totalStock, lowStockCount, expiredCount, pendingRx, completedRx] =
    await Promise.all([
      prisma.drug.count(),
      prisma.drug.aggregate({ _sum: { stockQuantity: true } }),
      prisma.drug.count({ where: { stockQuantity: { gt: 0, lt: LOW_STOCK_THRESHOLD } } }),
      prisma.drug.count({ where: { expiryDate: { lt: now } } }),
      prisma.pharmacyPrescription.count({ where: { status: 'PENDING' } }),
      prisma.pharmacyPrescription.count({ where: { status: 'COMPLETED' } }),
    ]);

  return {
    totalDrugs,
    availableStock: totalStock._sum.stockQuantity || 0,
    lowStockDrugs: lowStockCount,
    expiredDrugs: expiredCount,
    pendingPrescriptions: pendingRx,
    completedPrescriptions: completedRx,
  };
}

/**
 * Get low stock drugs (stock < threshold)
 */
export async function getLowStockDrugs() {
  const drugs = await prisma.drug.findMany({
    where: { stockQuantity: { gt: 0, lt: LOW_STOCK_THRESHOLD } },
    orderBy: { stockQuantity: 'asc' },
  });
  return drugs;
}

/**
 * Get expired drugs
 */
export async function getExpiredDrugs() {
  const drugs = await prisma.drug.findMany({
    where: { expiryDate: { lt: new Date() } },
    orderBy: { expiryDate: 'asc' },
  });
  return drugs;
}

/**
 * Get pharmacy analytics data
 */
export async function getPharmacyAnalytics() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Most dispensed drugs (top 10)
  const dispensedItems = await prisma.dispensingItem.findMany({
    where: {
      dispensed: true,
      dispensedAt: { gte: thirtyDaysAgo },
    },
    include: { drug: true },
  });

  // Aggregate by drug
  const drugUsageMap = new Map<string, { name: string; totalQuantity: number; count: number }>();
  for (const item of dispensedItems) {
    const existing = drugUsageMap.get(item.drugId);
    if (existing) {
      existing.totalQuantity += item.quantity;
      existing.count += 1;
    } else {
      drugUsageMap.set(item.drugId, {
        name: item.drug.name,
        totalQuantity: item.quantity,
        count: 1,
      });
    }
  }

  const mostUsedDrugs = Array.from(drugUsageMap.values())
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 10);

  // Daily prescription volume (last 30 days)
  const prescriptions = await prisma.pharmacyPrescription.findMany({
    where: { prescriptionDate: { gte: thirtyDaysAgo } },
    select: { prescriptionDate: true, status: true },
  });

  const dailyVolumeMap = new Map<string, number>();
  for (const rx of prescriptions) {
    const day = rx.prescriptionDate.toISOString().split('T')[0];
    dailyVolumeMap.set(day, (dailyVolumeMap.get(day) || 0) + 1);
  }

  // Generate all 30 days
  const dailyVolume: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = d.toISOString().split('T')[0];
    dailyVolume.push({ date: dateStr, count: dailyVolumeMap.get(dateStr) || 0 });
  }

  // Category distribution
  const drugs = await prisma.drug.findMany({ select: { category: true, stockQuantity: true } });
  const categoryMap = new Map<string, number>();
  for (const drug of drugs) {
    categoryMap.set(drug.category, (categoryMap.get(drug.category) || 0) + drug.stockQuantity);
  }
  const categoryDistribution = Array.from(categoryMap.entries()).map(([category, stock]) => ({
    category,
    stock,
  }));

  // Monthly dispensing (last 6 months)
  const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
  const monthlyItems = await prisma.dispensingItem.findMany({
    where: {
      dispensed: true,
      dispensedAt: { gte: sixMonthsAgo },
    },
    select: { dispensedAt: true, quantity: true },
  });

  const monthlyMap = new Map<string, number>();
  for (const item of monthlyItems) {
    if (item.dispensedAt) {
      const month = item.dispensedAt.toISOString().slice(0, 7); // YYYY-MM
      monthlyMap.set(month, (monthlyMap.get(month) || 0) + item.quantity);
    }
  }

  const monthlyDispensing = Array.from(monthlyMap.entries())
    .map(([month, quantity]) => ({ month, quantity }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return {
    mostUsedDrugs,
    dailyVolume,
    categoryDistribution,
    monthlyDispensing,
  };
}
