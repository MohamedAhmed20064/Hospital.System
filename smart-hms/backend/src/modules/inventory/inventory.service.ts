import prisma from '../../config/prisma';
import {
  CreateSupplierInput, UpdateSupplierInput,
  CreateInventoryItemInput, UpdateInventoryItemInput,
  CreateStockBatchInput, CreateTransactionInput,
  CreatePurchaseOrderInput,
} from './inventory.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Suppliers ─────────────────────────────────────────

export async function createSupplier(data: CreateSupplierInput) {
  return prisma.supplier.create({ data });
}

export async function getSuppliers(params: PaginationParams, search?: string) {
  const where = {
    deletedAt: null,
    ...(search ? { name: { contains: search, mode: 'insensitive' as const } } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.supplier.findMany({ where, skip: params.skip, take: params.limit, orderBy: { name: 'asc' } }),
    prisma.supplier.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getSupplierById(id: string) {
  const supplier = await prisma.supplier.findUnique({ where: { id }, include: { purchaseOrders: { take: 10, orderBy: { createdAt: 'desc' } } } });
  if (!supplier || supplier.deletedAt) throw createError(404, 'Supplier not found');
  return supplier;
}

export async function updateSupplier(id: string, data: UpdateSupplierInput) {
  const supplier = await prisma.supplier.findUnique({ where: { id } });
  if (!supplier || supplier.deletedAt) throw createError(404, 'Supplier not found');
  return prisma.supplier.update({ where: { id }, data });
}

export async function deleteSupplier(id: string) {
  const supplier = await prisma.supplier.findUnique({ where: { id } });
  if (!supplier) throw createError(404, 'Supplier not found');
  return prisma.supplier.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
}

// ── Inventory Items ───────────────────────────────────

export async function createItem(data: CreateInventoryItemInput) {
  const existing = await prisma.inventoryItem.findUnique({ where: { sku: data.sku } });
  if (existing) throw createError(409, 'Item with this SKU already exists');

  if (data.supplierId) {
    const supplier = await prisma.supplier.findUnique({ where: { id: data.supplierId } });
    if (!supplier) throw createError(404, 'Supplier not found');
  }

  return prisma.inventoryItem.create({
    data,
    include: { supplier: true },
  });
}

export async function getItems(params: PaginationParams, filters?: { category?: string; search?: string }) {
  const where: Record<string, unknown> = { deletedAt: null };
  if (filters?.category) where.category = filters.category;
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { sku: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.inventoryItem.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { name: 'asc' },
      include: { supplier: { select: { id: true, name: true } }, _count: { select: { stockBatches: true } } },
    }),
    prisma.inventoryItem.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getItemById(id: string) {
  const item = await prisma.inventoryItem.findUnique({
    where: { id },
    include: {
      supplier: true,
      stockBatches: { orderBy: { expiryDate: 'asc' } },
      transactions: { take: 20, orderBy: { createdAt: 'desc' }, include: { user: { select: { id: true, email: true } } } },
    },
  });
  if (!item || item.deletedAt) throw createError(404, 'Item not found');
  return item;
}

export async function updateItem(id: string, data: UpdateInventoryItemInput) {
  const item = await prisma.inventoryItem.findUnique({ where: { id } });
  if (!item || item.deletedAt) throw createError(404, 'Item not found');
  return prisma.inventoryItem.update({ where: { id }, data, include: { supplier: true } });
}

export async function deleteItem(id: string) {
  const item = await prisma.inventoryItem.findUnique({ where: { id } });
  if (!item) throw createError(404, 'Item not found');
  return prisma.inventoryItem.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
}

// ── Stock ─────────────────────────────────────────────

export async function addStockBatch(data: CreateStockBatchInput) {
  const item = await prisma.inventoryItem.findUnique({ where: { id: data.itemId } });
  if (!item) throw createError(404, 'Item not found');

  return prisma.inventoryStock.create({
    data: {
      ...data,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
    },
    include: { item: { select: { id: true, name: true, sku: true } } },
  });
}

export async function getStockLevels(params: PaginationParams) {
  const [data, total] = await Promise.all([
    prisma.inventoryStock.findMany({
      skip: params.skip,
      take: params.limit,
      orderBy: { expiryDate: 'asc' },
      include: { item: { select: { id: true, name: true, sku: true, category: true, unit: true, reorderThreshold: true } } },
    }),
    prisma.inventoryStock.count(),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getLowStockItems() {
  // Items where total stock across batches is at or below reorder threshold
  const items = await prisma.inventoryItem.findMany({
    where: { active: true, deletedAt: null },
    include: { stockBatches: { select: { quantity: true } }, supplier: { select: { id: true, name: true } } },
  });

  return items
    .map((item) => {
      const totalQty = item.stockBatches.reduce((sum, b) => sum + b.quantity, 0);
      return { ...item, totalStock: totalQty };
    })
    .filter((item) => item.totalStock <= item.reorderThreshold);
}

export async function getExpiringStock(daysAhead = 30) {
  const cutoff = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  return prisma.inventoryStock.findMany({
    where: { expiryDate: { lte: cutoff, gte: new Date() }, quantity: { gt: 0 } },
    orderBy: { expiryDate: 'asc' },
    include: { item: { select: { id: true, name: true, sku: true, category: true } } },
  });
}

// ── Transactions ──────────────────────────────────────

export async function createTransaction(data: CreateTransactionInput & { userId: string }) {
  const item = await prisma.inventoryItem.findUnique({ where: { id: data.itemId } });
  if (!item) throw createError(404, 'Item not found');

  return prisma.inventoryTransaction.create({
    data,
    include: { item: { select: { id: true, name: true, sku: true } }, user: { select: { id: true, email: true } } },
  });
}

export async function getTransactions(params: PaginationParams, itemId?: string) {
  const where = itemId ? { itemId } : {};

  const [data, total] = await Promise.all([
    prisma.inventoryTransaction.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        item: { select: { id: true, name: true, sku: true } },
        user: { select: { id: true, email: true } },
      },
    }),
    prisma.inventoryTransaction.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Purchase Orders ───────────────────────────────────

export async function createPurchaseOrder(data: CreatePurchaseOrderInput) {
  const supplier = await prisma.supplier.findUnique({ where: { id: data.supplierId } });
  if (!supplier) throw createError(404, 'Supplier not found');

  // Validate all items exist
  const itemIds = data.items.map((i) => i.itemId);
  const existingItems = await prisma.inventoryItem.findMany({ where: { id: { in: itemIds } } });
  if (existingItems.length !== itemIds.length) throw createError(400, 'One or more items not found');

  const totalAmount = data.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  return prisma.purchaseOrder.create({
    data: {
      supplierId: data.supplierId,
      notes: data.notes,
      totalAmount,
      items: {
        create: data.items.map((i) => ({
          itemId: i.itemId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      },
    },
    include: {
      supplier: { select: { id: true, name: true } },
      items: { include: { item: { select: { id: true, name: true, sku: true } } } },
    },
  });
}

export async function getPurchaseOrders(params: PaginationParams, status?: string) {
  const where = status ? { status } : {};

  const [data, total] = await Promise.all([
    prisma.purchaseOrder.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        supplier: { select: { id: true, name: true } },
        items: { include: { item: { select: { id: true, name: true, sku: true } } } },
      },
    }),
    prisma.purchaseOrder.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getPurchaseOrderById(id: string) {
  const po = await prisma.purchaseOrder.findUnique({
    where: { id },
    include: {
      supplier: true,
      items: { include: { item: true } },
    },
  });
  if (!po) throw createError(404, 'Purchase order not found');
  return po;
}

export async function updatePurchaseOrderStatus(id: string, status: string) {
  const po = await prisma.purchaseOrder.findUnique({ where: { id } });
  if (!po) throw createError(404, 'Purchase order not found');

  const updateData: Record<string, unknown> = { status };
  if (status === 'SUBMITTED') updateData.orderedAt = new Date();
  if (status === 'RECEIVED') updateData.receivedAt = new Date();

  return prisma.purchaseOrder.update({
    where: { id },
    data: updateData,
    include: {
      supplier: { select: { id: true, name: true } },
      items: { include: { item: { select: { id: true, name: true, sku: true } } } },
    },
  });
}
