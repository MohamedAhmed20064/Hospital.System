import prisma from '../../config/prisma';
import { RecordFlowInput } from './advanced-analytics.schema';
import { createError } from '../../middleware/errorHandler';
import { logger } from '../../utils/logger';

// ── Hospital KPIs ──

export async function getHospitalKPIs() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [
    totalPatients, totalDoctors, totalEmployees,
    todayAppointments, todayCompleted, todayNoShow, todayCancelled,
    monthAppointments, monthCompleted, monthNoShow,
    monthRevenue, monthPaidAmount,
    activeInventoryAlerts,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count({ where: { active: true } }),
    prisma.employee.count({ where: { employmentStatus: 'ACTIVE' } }),
    prisma.appointment.count({ where: { startAt: { gte: todayStart, lt: todayEnd } } }),
    prisma.appointment.count({ where: { startAt: { gte: todayStart, lt: todayEnd }, status: 'COMPLETED' } }),
    prisma.appointment.count({ where: { startAt: { gte: todayStart, lt: todayEnd }, status: 'NO_SHOW' } }),
    prisma.appointment.count({ where: { startAt: { gte: todayStart, lt: todayEnd }, status: 'CANCELLED' } }),
    prisma.appointment.count({ where: { startAt: { gte: monthStart, lt: monthEnd } } }),
    prisma.appointment.count({ where: { startAt: { gte: monthStart, lt: monthEnd }, status: 'COMPLETED' } }),
    prisma.appointment.count({ where: { startAt: { gte: monthStart, lt: monthEnd }, status: 'NO_SHOW' } }),
    prisma.invoice.aggregate({ where: { createdAt: { gte: monthStart, lt: monthEnd }, status: { not: 'CANCELLED' } }, _sum: { totalAmount: true } }),
    prisma.invoice.aggregate({ where: { createdAt: { gte: monthStart, lt: monthEnd } }, _sum: { paidAmount: true } }),
    prisma.inventoryStock.count({ where: { quantity: { lte: 0 } } }),
  ]);

  return {
    totalPatients,
    totalDoctors,
    totalEmployees,
    today: {
      appointments: todayAppointments,
      completed: todayCompleted,
      noShow: todayNoShow,
      cancelled: todayCancelled,
      completionRate: todayAppointments > 0 ? +(todayCompleted / todayAppointments * 100).toFixed(1) : 0,
      noShowRate: todayAppointments > 0 ? +(todayNoShow / todayAppointments * 100).toFixed(1) : 0,
    },
    month: {
      appointments: monthAppointments,
      completed: monthCompleted,
      noShow: monthNoShow,
      completionRate: monthAppointments > 0 ? +(monthCompleted / monthAppointments * 100).toFixed(1) : 0,
      noShowRate: monthAppointments > 0 ? +(monthNoShow / monthAppointments * 100).toFixed(1) : 0,
      revenue: monthRevenue._sum.totalAmount || 0,
      collected: monthPaidAmount._sum.paidAmount || 0,
    },
    activeInventoryAlerts,
  };
}

// ── Patient Flow ──

export async function recordPatientFlow(data: RecordFlowInput) {
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  return prisma.patientFlowRecord.create({ data });
}

export async function getPatientFlow(filters: { department?: string; from?: string; to?: string }) {
  const where: Record<string, unknown> = {};
  if (filters.department) where.department = filters.department;
  if (filters.from || filters.to) {
    where.timestamp = {};
    if (filters.from) (where.timestamp as Record<string, unknown>).gte = new Date(filters.from);
    if (filters.to) (where.timestamp as Record<string, unknown>).lte = new Date(filters.to);
  }

  const records = await prisma.patientFlowRecord.findMany({
    where,
    orderBy: { timestamp: 'desc' },
    take: 500,
  });

  // Aggregate by department
  const departmentStats: Record<string, { checkins: number; checkouts: number; transfers: number; avgWait: number; totalWait: number; waitCount: number }> = {};
  records.forEach((r) => {
    if (!departmentStats[r.department]) {
      departmentStats[r.department] = { checkins: 0, checkouts: 0, transfers: 0, avgWait: 0, totalWait: 0, waitCount: 0 };
    }
    const s = departmentStats[r.department];
    if (r.action === 'CHECKIN') s.checkins++;
    if (r.action === 'CHECKOUT') s.checkouts++;
    if (r.action === 'TRANSFER') s.transfers++;
    if (r.waitTimeMin) { s.totalWait += r.waitTimeMin; s.waitCount++; }
  });

  Object.values(departmentStats).forEach((s) => {
    s.avgWait = s.waitCount > 0 ? +(s.totalWait / s.waitCount).toFixed(1) : 0;
  });

  return { records: records.slice(0, 100), departmentStats };
}

// ── Doctor Performance Insights ──

export async function getDoctorPerformanceInsights(doctorId?: string) {
  const where = doctorId ? { doctorId } : {};

  const metrics = await prisma.doctorPerformanceMetric.findMany({
    where,
    orderBy: [{ period: 'desc' }, { doctorId: 'asc' }],
    take: 50,
    include: { doctor: { select: { id: true, name: true, specialty: true } } },
  });

  return metrics;
}

// ── Revenue Analytics ──

export async function getRevenueAnalytics(from?: string, to?: string) {
  const fromDate = from ? new Date(from) : new Date(new Date().getFullYear(), 0, 1);
  const toDate = to ? new Date(to) : new Date();

  const invoices = await prisma.invoice.findMany({
    where: {
      createdAt: { gte: fromDate, lte: toDate },
      status: { not: 'CANCELLED' },
    },
    select: { totalAmount: true, paidAmount: true, status: true, createdAt: true },
  });

  // Group by month
  const byMonth: Record<string, { revenue: number; collected: number; outstanding: number; count: number }> = {};
  invoices.forEach((inv) => {
    const key = inv.createdAt.toISOString().slice(0, 7); // "YYYY-MM"
    if (!byMonth[key]) byMonth[key] = { revenue: 0, collected: 0, outstanding: 0, count: 0 };
    byMonth[key].revenue += inv.totalAmount;
    byMonth[key].collected += inv.paidAmount;
    byMonth[key].outstanding += (inv.totalAmount - inv.paidAmount);
    byMonth[key].count++;
  });

  const totalRevenue = invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);

  return {
    totalRevenue: +totalRevenue.toFixed(2),
    totalCollected: +totalCollected.toFixed(2),
    outstanding: +(totalRevenue - totalCollected).toFixed(2),
    collectionRate: totalRevenue > 0 ? +(totalCollected / totalRevenue * 100).toFixed(1) : 0,
    byMonth: Object.entries(byMonth).map(([month, data]) => ({ month, ...data })).sort((a, b) => a.month.localeCompare(b.month)),
  };
}

// ── No-Show Analysis ──

export async function getNoShowAnalysis() {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, 1);

  const appointments = await prisma.appointment.findMany({
    where: { startAt: { gte: sixMonthsAgo } },
    select: { startAt: true, status: true, doctorId: true },
  });

  // By day of week
  const byDayOfWeek: number[] = new Array(7).fill(0);
  const byDayOfWeekTotal: number[] = new Array(7).fill(0);
  // By hour
  const byHour: number[] = new Array(24).fill(0);
  const byHourTotal: number[] = new Array(24).fill(0);

  appointments.forEach((a) => {
    const day = a.startAt.getDay();
    const hour = a.startAt.getHours();
    byDayOfWeekTotal[day]++;
    byHourTotal[hour]++;
    if (a.status === 'NO_SHOW') {
      byDayOfWeek[day]++;
      byHour[hour]++;
    }
  });

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const noShowByDay = dayNames.map((name, i) => ({
    day: name,
    rate: byDayOfWeekTotal[i] > 0 ? +(byDayOfWeek[i] / byDayOfWeekTotal[i] * 100).toFixed(1) : 0,
    count: byDayOfWeek[i],
    total: byDayOfWeekTotal[i],
  }));

  const noShowByHour = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    rate: byHourTotal[i] > 0 ? +(byHour[i] / byHourTotal[i] * 100).toFixed(1) : 0,
    count: byHour[i],
    total: byHourTotal[i],
  }));

  const totalAppointments = appointments.length;
  const totalNoShow = appointments.filter(a => a.status === 'NO_SHOW').length;

  return {
    overallRate: totalAppointments > 0 ? +(totalNoShow / totalAppointments * 100).toFixed(1) : 0,
    totalAppointments,
    totalNoShow,
    byDayOfWeek: noShowByDay,
    byHour: noShowByHour.filter(h => h.total > 0),
  };
}

// ── Snapshots ──

export async function getSnapshots(filters: { type?: string; category?: string; from?: string; to?: string }) {
  const where: Record<string, unknown> = {};
  if (filters.type) where.type = filters.type;
  if (filters.category) where.category = filters.category;

  const snapshots = await prisma.analyticsSnapshot.findMany({
    where,
    orderBy: { period: 'desc' },
    take: 100,
  });

  return snapshots;
}

export async function generateDailySnapshot() {
  const today = new Date().toISOString().split('T')[0];
  const kpis = await getHospitalKPIs();

  const snapshot = await prisma.analyticsSnapshot.upsert({
    where: { type_period_category: { type: 'DAILY', period: today, category: 'hospital_kpi' } },
    create: { type: 'DAILY', period: today, category: 'hospital_kpi', data: JSON.stringify(kpis) },
    update: { data: JSON.stringify(kpis) },
  });

  logger.info(`Daily snapshot generated for ${today}`);
  return snapshot;
}
