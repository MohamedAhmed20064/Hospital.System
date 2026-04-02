import { Router } from 'express';
import {
  createSupplier, listSuppliers, getSupplier, updateSupplier, deleteSupplier,
  createItem, listItems, getItem, updateItem, deleteItem,
  addStock, listStock, lowStock, expiringStock,
  createTransaction, listTransactions,
  createPO, listPOs, getPO, updatePOStatus,
} from './inventory.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

// Suppliers
router.post('/suppliers', authorize(...PERMISSIONS.inventory.suppliersWrite), createSupplier);
router.get('/suppliers', authorize(...PERMISSIONS.inventory.suppliersRead), listSuppliers);
router.get('/suppliers/:id', authorize(...PERMISSIONS.inventory.suppliersRead), getSupplier);
router.put('/suppliers/:id', authorize(...PERMISSIONS.inventory.suppliersWrite), updateSupplier);
router.delete('/suppliers/:id', authorize(...PERMISSIONS.inventory.suppliersWrite), deleteSupplier);

// Items
router.post('/items', authorize(...PERMISSIONS.inventory.itemsWrite), createItem);
router.get('/items', authorize(...PERMISSIONS.inventory.itemsRead), listItems);
router.get('/items/:id', authorize(...PERMISSIONS.inventory.itemsRead), getItem);
router.put('/items/:id', authorize(...PERMISSIONS.inventory.itemsWrite), updateItem);
router.delete('/items/:id', authorize(...PERMISSIONS.inventory.itemsWrite), deleteItem);

// Stock
router.post('/stock', authorize(...PERMISSIONS.inventory.stockAdd), addStock);
router.get('/stock', authorize(...PERMISSIONS.inventory.stockRead), listStock);
router.get('/stock/low', authorize(...PERMISSIONS.inventory.stockRead), lowStock);
router.get('/stock/expiring', authorize(...PERMISSIONS.inventory.stockRead), expiringStock);

// Transactions
router.post('/transactions', authorize(...PERMISSIONS.inventory.transactionsCreate), createTransaction);
router.get('/transactions', authorize(...PERMISSIONS.inventory.transactionsRead), listTransactions);

// Purchase Orders
router.post('/purchase-orders', authorize(...PERMISSIONS.inventory.purchaseOrdersCreate), createPO);
router.get('/purchase-orders', authorize(...PERMISSIONS.inventory.purchaseOrdersRead), listPOs);
router.get('/purchase-orders/:id', authorize(...PERMISSIONS.inventory.purchaseOrdersRead), getPO);
router.patch('/purchase-orders/:id/status', authorize(...PERMISSIONS.inventory.purchaseOrdersUpdateStatus), updatePOStatus);

export default router;
