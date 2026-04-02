import { Router } from 'express';
import {
  createInvoice, listInvoices, getInvoice, updateInvoice, deleteInvoice,
  createPayment, listPayments, updatePaymentStatus,
  createClaim, listClaims, updateClaim,
  revenueReport,
} from './finance.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

// Invoices
router.post('/invoices', authorize(...PERMISSIONS.finance.invoicesWrite), createInvoice);
router.get('/invoices', authorize(...PERMISSIONS.finance.invoicesRead), listInvoices);
router.get('/invoices/:id', authorize(...PERMISSIONS.finance.invoicesRead), getInvoice);
router.put('/invoices/:id', authorize(...PERMISSIONS.finance.invoicesWrite), updateInvoice);
router.delete('/invoices/:id', authorize(...PERMISSIONS.finance.invoicesDelete), deleteInvoice);

// Payments
router.post('/payments', authorize(...PERMISSIONS.finance.paymentsCreate), createPayment);
router.get('/payments', authorize(...PERMISSIONS.finance.paymentsRead), listPayments);
router.patch('/payments/:id/status', authorize(...PERMISSIONS.finance.paymentsUpdateStatus), updatePaymentStatus);

// Insurance Claims
router.post('/claims', authorize(...PERMISSIONS.finance.claimsCreate), createClaim);
router.get('/claims', authorize(...PERMISSIONS.finance.claimsRead), listClaims);
router.put('/claims/:id', authorize(...PERMISSIONS.finance.claimsUpdate), updateClaim);

// Revenue Reports
router.get('/revenue', authorize(...PERMISSIONS.finance.revenue), revenueReport);

export default router;
