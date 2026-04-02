import { Request, Response, NextFunction } from 'express';
import {
  createInvoiceSchema, updateInvoiceSchema,
  createPaymentSchema, updatePaymentStatusSchema,
  createInsuranceClaimSchema, updateInsuranceClaimSchema,
} from './finance.schema';
import * as financeService from './finance.service';
import { getPaginationParams } from '../../utils/pagination';

// ── Invoices ──────────────────────────────────────────

export async function createInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createInvoiceSchema.parse(req.body);
    const invoice = await financeService.createInvoice(data);
    res.status(201).json({ success: true, data: invoice });
  } catch (error) { next(error); }
}

export async function listInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      patientId: req.query.patientId as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await financeService.getInvoices(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const invoice = await financeService.getInvoiceById(req.params.id);
    res.json({ success: true, data: invoice });
  } catch (error) { next(error); }
}

export async function updateInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateInvoiceSchema.parse(req.body);
    const invoice = await financeService.updateInvoice(req.params.id, data);
    res.json({ success: true, data: invoice });
  } catch (error) { next(error); }
}

export async function deleteInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    await financeService.deleteInvoice(req.params.id);
    res.json({ success: true, message: 'Invoice cancelled' });
  } catch (error) { next(error); }
}

// ── Payments ──────────────────────────────────────────

export async function createPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPaymentSchema.parse(req.body);
    const payment = await financeService.createPayment(data);
    res.status(201).json({ success: true, data: payment });
  } catch (error) { next(error); }
}

export async function listPayments(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const invoiceId = req.query.invoiceId as string | undefined;
    const result = await financeService.getPayments(params, invoiceId);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function updatePaymentStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = updatePaymentStatusSchema.parse(req.body);
    const payment = await financeService.updatePaymentStatus(req.params.id, status);
    res.json({ success: true, data: payment });
  } catch (error) { next(error); }
}

// ── Insurance Claims ──────────────────────────────────

export async function createClaim(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createInsuranceClaimSchema.parse(req.body);
    const claim = await financeService.createInsuranceClaim(data);
    res.status(201).json({ success: true, data: claim });
  } catch (error) { next(error); }
}

export async function listClaims(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const status = req.query.status as string | undefined;
    const result = await financeService.getInsuranceClaims(params, status);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function updateClaim(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateInsuranceClaimSchema.parse(req.body);
    const claim = await financeService.updateInsuranceClaim(req.params.id, data);
    res.json({ success: true, data: claim });
  } catch (error) { next(error); }
}

// ── Revenue ───────────────────────────────────────────

export async function revenueReport(req: Request, res: Response, next: NextFunction) {
  try {
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const result = await financeService.getRevenueReport(from, to);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}
