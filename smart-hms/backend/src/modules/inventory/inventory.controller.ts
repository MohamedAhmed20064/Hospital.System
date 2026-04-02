import { Request, Response, NextFunction } from 'express';
import {
  createSupplierSchema, updateSupplierSchema,
  createInventoryItemSchema, updateInventoryItemSchema,
  createStockBatchSchema, createTransactionSchema,
  createPurchaseOrderSchema, updatePurchaseOrderStatusSchema,
} from './inventory.schema';
import * as inventoryService from './inventory.service';
import { getPaginationParams } from '../../utils/pagination';

// ── Suppliers ─────────────────────────────────────────

export async function createSupplier(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createSupplierSchema.parse(req.body);
    const supplier = await inventoryService.createSupplier(data);
    res.status(201).json({ success: true, data: supplier });
  } catch (error) { next(error); }
}

export async function listSuppliers(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const search = req.query.search as string | undefined;
    const result = await inventoryService.getSuppliers(params, search);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getSupplier(req: Request, res: Response, next: NextFunction) {
  try {
    const supplier = await inventoryService.getSupplierById(req.params.id);
    res.json({ success: true, data: supplier });
  } catch (error) { next(error); }
}

export async function updateSupplier(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateSupplierSchema.parse(req.body);
    const supplier = await inventoryService.updateSupplier(req.params.id, data);
    res.json({ success: true, data: supplier });
  } catch (error) { next(error); }
}

export async function deleteSupplier(req: Request, res: Response, next: NextFunction) {
  try {
    await inventoryService.deleteSupplier(req.params.id);
    res.json({ success: true, message: 'Supplier archived' });
  } catch (error) { next(error); }
}

// ── Inventory Items ───────────────────────────────────

export async function createItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createInventoryItemSchema.parse(req.body);
    const item = await inventoryService.createItem(data);
    res.status(201).json({ success: true, data: item });
  } catch (error) { next(error); }
}

export async function listItems(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      category: req.query.category as string | undefined,
      search: req.query.search as string | undefined,
    };
    const result = await inventoryService.getItems(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getItem(req: Request, res: Response, next: NextFunction) {
  try {
    const item = await inventoryService.getItemById(req.params.id);
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
}

export async function updateItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateInventoryItemSchema.parse(req.body);
    const item = await inventoryService.updateItem(req.params.id, data);
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
}

export async function deleteItem(req: Request, res: Response, next: NextFunction) {
  try {
    await inventoryService.deleteItem(req.params.id);
    res.json({ success: true, message: 'Item archived' });
  } catch (error) { next(error); }
}

// ── Stock ─────────────────────────────────────────────

export async function addStock(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createStockBatchSchema.parse(req.body);
    const batch = await inventoryService.addStockBatch(data);
    res.status(201).json({ success: true, data: batch });
  } catch (error) { next(error); }
}

export async function listStock(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const result = await inventoryService.getStockLevels(params);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function lowStock(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await inventoryService.getLowStockItems();
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function expiringStock(req: Request, res: Response, next: NextFunction) {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const result = await inventoryService.getExpiringStock(days);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

// ── Transactions ──────────────────────────────────────

export async function createTransaction(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createTransactionSchema.parse(req.body);
    const tx = await inventoryService.createTransaction({ ...data, userId: req.user!.userId });
    res.status(201).json({ success: true, data: tx });
  } catch (error) { next(error); }
}

export async function listTransactions(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const itemId = req.query.itemId as string | undefined;
    const result = await inventoryService.getTransactions(params, itemId);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

// ── Purchase Orders ───────────────────────────────────

export async function createPO(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPurchaseOrderSchema.parse(req.body);
    const po = await inventoryService.createPurchaseOrder(data);
    res.status(201).json({ success: true, data: po });
  } catch (error) { next(error); }
}

export async function listPOs(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const status = req.query.status as string | undefined;
    const result = await inventoryService.getPurchaseOrders(params, status);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getPO(req: Request, res: Response, next: NextFunction) {
  try {
    const po = await inventoryService.getPurchaseOrderById(req.params.id);
    res.json({ success: true, data: po });
  } catch (error) { next(error); }
}

export async function updatePOStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = updatePurchaseOrderStatusSchema.parse(req.body);
    const po = await inventoryService.updatePurchaseOrderStatus(req.params.id, status);
    res.json({ success: true, data: po });
  } catch (error) { next(error); }
}
