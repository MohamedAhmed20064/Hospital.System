import prisma from '../../config/prisma';
import {
  CreateInvoiceInput, UpdateInvoiceInput,
  CreatePaymentInput, CreateInsuranceClaimInput, UpdateInsuranceClaimInput,
} from './finance.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Invoice number generator ──────────────────────────

async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const prefix = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const count = await prisma.invoice.count({
    where: { invoiceNumber: { startsWith: prefix } },
  });
  return `${prefix}-${String(count + 1).padStart(4, '0')}`;
}

// ── Invoices ──────────────────────────────────────────

export async function createInvoice(data: CreateInvoiceInput) {
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: data.appointmentId } });
    if (!appointment) throw createError(404, 'Appointment not found');

    const existingInvoice = await prisma.invoice.findUnique({ where: { appointmentId: data.appointmentId } });
    if (existingInvoice) throw createError(409, 'An invoice already exists for this appointment');
  }

  const subtotal = data.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const totalAmount = subtotal + (data.tax || 0) - (data.discount || 0);
  const invoiceNumber = await generateInvoiceNumber();

  return prisma.invoice.create({
    data: {
      invoiceNumber,
      patientId: data.patientId,
      appointmentId: data.appointmentId,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      notes: data.notes,
      subtotal,
      tax: data.tax || 0,
      discount: data.discount || 0,
      totalAmount,
      items: {
        create: data.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        })),
      },
    },
    include: {
      patient: { select: { id: true, name: true, nationalId: true } },
      items: true,
    },
  });
}

export async function getInvoices(params: PaginationParams, filters?: { patientId?: string; status?: string }) {
  const where: Record<string, unknown> = { deletedAt: null };
  if (filters?.patientId) where.patientId = filters.patientId;
  if (filters?.status) where.status = filters.status;

  const [data, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        patient: { select: { id: true, name: true, nationalId: true } },
        _count: { select: { payments: true } },
      },
    }),
    prisma.invoice.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getInvoiceById(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      patient: { select: { id: true, name: true, nationalId: true, phone: true } },
      appointment: { include: { doctor: { select: { id: true, name: true, specialty: true } } } },
      items: true,
      payments: { orderBy: { createdAt: 'desc' } },
      insuranceClaim: true,
    },
  });
  if (!invoice || invoice.deletedAt) throw createError(404, 'Invoice not found');
  return invoice;
}

export async function updateInvoice(id: string, data: UpdateInvoiceInput) {
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice || invoice.deletedAt) throw createError(404, 'Invoice not found');

  return prisma.invoice.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    },
    include: {
      patient: { select: { id: true, name: true } },
      items: true,
    },
  });
}

export async function deleteInvoice(id: string) {
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) throw createError(404, 'Invoice not found');
  return prisma.invoice.update({ where: { id }, data: { deletedAt: new Date(), status: 'CANCELLED' } });
}

// ── Payments ──────────────────────────────────────────

export async function createPayment(data: CreatePaymentInput) {
  const invoice = await prisma.invoice.findUnique({ where: { id: data.invoiceId } });
  if (!invoice || invoice.deletedAt) throw createError(404, 'Invoice not found');
  if (invoice.status === 'PAID') throw createError(400, 'Invoice is already fully paid');
  if (invoice.status === 'CANCELLED') throw createError(400, 'Cannot pay a cancelled invoice');

  const remaining = invoice.totalAmount - invoice.paidAmount;
  if (data.amount > remaining) {
    throw createError(400, `Payment amount exceeds remaining balance of ${remaining.toFixed(2)}`);
  }

  const payment = await prisma.payment.create({
    data: {
      ...data,
      status: 'COMPLETED',
      paidAt: new Date(),
    },
    include: { invoice: { select: { id: true, invoiceNumber: true } } },
  });

  // Update invoice paid amount and status
  const newPaidAmount = invoice.paidAmount + data.amount;
  const newStatus = newPaidAmount >= invoice.totalAmount ? 'PAID' : 'PARTIALLY_PAID';

  await prisma.invoice.update({
    where: { id: data.invoiceId },
    data: { paidAmount: newPaidAmount, status: newStatus },
  });

  return payment;
}

export async function getPayments(params: PaginationParams, invoiceId?: string) {
  const where = invoiceId ? { invoiceId } : {};

  const [data, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { invoice: { select: { id: true, invoiceNumber: true, patientId: true } } },
    }),
    prisma.payment.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function updatePaymentStatus(id: string, status: string) {
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) throw createError(404, 'Payment not found');

  return prisma.payment.update({
    where: { id },
    data: { status },
    include: { invoice: { select: { id: true, invoiceNumber: true } } },
  });
}

// ── Insurance Claims ──────────────────────────────────

export async function createInsuranceClaim(data: CreateInsuranceClaimInput) {
  const invoice = await prisma.invoice.findUnique({ where: { id: data.invoiceId } });
  if (!invoice) throw createError(404, 'Invoice not found');

  const existingClaim = await prisma.insuranceClaim.findUnique({ where: { invoiceId: data.invoiceId } });
  if (existingClaim) throw createError(409, 'A claim already exists for this invoice');

  return prisma.insuranceClaim.create({
    data,
    include: { invoice: { select: { id: true, invoiceNumber: true, totalAmount: true } } },
  });
}

export async function getInsuranceClaims(params: PaginationParams, status?: string) {
  const where = status ? { status } : {};

  const [data, total] = await Promise.all([
    prisma.insuranceClaim.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { invoice: { select: { id: true, invoiceNumber: true, totalAmount: true, patientId: true } } },
    }),
    prisma.insuranceClaim.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function updateInsuranceClaim(id: string, data: UpdateInsuranceClaimInput) {
  const claim = await prisma.insuranceClaim.findUnique({ where: { id } });
  if (!claim) throw createError(404, 'Claim not found');

  const updateData: Record<string, unknown> = { ...data };
  if (data.status && ['APPROVED', 'DENIED', 'PAID'].includes(data.status)) {
    updateData.resolvedAt = new Date();
  }

  return prisma.insuranceClaim.update({
    where: { id },
    data: updateData,
    include: { invoice: { select: { id: true, invoiceNumber: true, totalAmount: true } } },
  });
}

// ── Revenue Reports ───────────────────────────────────

export async function getRevenueReport(from?: string, to?: string) {
  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = to ? new Date(to) : new Date();

  const [totalRevenue, payments, invoicesByStatus, topMethods] = await Promise.all([
    prisma.payment.aggregate({
      where: { status: 'COMPLETED', paidAt: { gte: fromDate, lte: toDate } },
      _sum: { amount: true },
      _count: { amount: true },
    }),
    prisma.payment.findMany({
      where: { status: 'COMPLETED', paidAt: { gte: fromDate, lte: toDate } },
      select: { paidAt: true, amount: true, method: true },
      orderBy: { paidAt: 'asc' },
    }),
    prisma.invoice.groupBy({
      by: ['status'],
      where: { createdAt: { gte: fromDate, lte: toDate }, deletedAt: null },
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.payment.groupBy({
      by: ['method'],
      where: { status: 'COMPLETED', paidAt: { gte: fromDate, lte: toDate } },
      _sum: { amount: true },
      _count: { id: true },
    }),
  ]);

  // Daily revenue breakdown
  const dailyRevenue: Record<string, number> = {};
  payments.forEach((p) => {
    if (p.paidAt) {
      const day = p.paidAt.toISOString().split('T')[0];
      dailyRevenue[day] = (dailyRevenue[day] || 0) + p.amount;
    }
  });

  const outstandingBalance = await prisma.invoice.aggregate({
    where: { status: { in: ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'] }, deletedAt: null },
    _sum: { totalAmount: true, paidAmount: true },
  });

  return {
    period: { from: fromDate.toISOString(), to: toDate.toISOString() },
    totalRevenue: totalRevenue._sum.amount || 0,
    totalPayments: totalRevenue._count.amount || 0,
    outstandingBalance: (outstandingBalance._sum.totalAmount || 0) - (outstandingBalance._sum.paidAmount || 0),
    invoicesByStatus,
    paymentsByMethod: topMethods,
    dailyRevenue: Object.entries(dailyRevenue).map(([date, amount]) => ({ date, amount })),
  };
}
