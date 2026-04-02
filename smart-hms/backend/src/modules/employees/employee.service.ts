import prisma from '../../config/prisma';
import { CreateEmployeeInput, UpdateEmployeeInput, RecordAttendanceInput, CreateShiftInput } from './employee.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Employees ──

export async function createEmployee(data: CreateEmployeeInput) {
  const existing = await prisma.employee.findUnique({ where: { employeeNumber: data.employeeNumber } });
  if (existing) throw createError(409, 'Employee number already exists');

  return prisma.employee.create({
    data: { ...data, hireDate: new Date(data.hireDate) },
  });
}

export async function getEmployees(params: PaginationParams, filters: { department?: string; status?: string; search?: string }) {
  const where: Record<string, unknown> = { deletedAt: null };
  if (filters.department) where.department = filters.department;
  if (filters.status) where.employmentStatus = filters.status;
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' as const } },
      { employeeNumber: { contains: filters.search, mode: 'insensitive' as const } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { name: 'asc' },
    }),
    prisma.employee.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getEmployeeById(id: string) {
  const emp = await prisma.employee.findUnique({
    where: { id },
    include: { employeeShifts: true },
  });
  if (!emp || emp.deletedAt) throw createError(404, 'Employee not found');
  return emp;
}

export async function updateEmployee(id: string, data: UpdateEmployeeInput) {
  const emp = await prisma.employee.findUnique({ where: { id } });
  if (!emp || emp.deletedAt) throw createError(404, 'Employee not found');

  return prisma.employee.update({
    where: { id },
    data: {
      ...data,
      ...(data.terminationDate ? { terminationDate: new Date(data.terminationDate) } : {}),
    },
  });
}

export async function deleteEmployee(id: string) {
  const emp = await prisma.employee.findUnique({ where: { id } });
  if (!emp) throw createError(404, 'Employee not found');
  return prisma.employee.update({ where: { id }, data: { deletedAt: new Date(), employmentStatus: 'TERMINATED' } });
}

// ── Attendance ──

export async function recordAttendance(data: RecordAttendanceInput) {
  const emp = await prisma.employee.findUnique({ where: { id: data.employeeId } });
  if (!emp) throw createError(404, 'Employee not found');

  const date = new Date(data.date);
  return prisma.attendance.upsert({
    where: { employeeId_date: { employeeId: data.employeeId, date } },
    create: {
      employeeId: data.employeeId,
      date,
      checkIn: data.checkIn ? new Date(data.checkIn) : null,
      checkOut: data.checkOut ? new Date(data.checkOut) : null,
      status: data.status,
      notes: data.notes,
    },
    update: {
      checkIn: data.checkIn ? new Date(data.checkIn) : undefined,
      checkOut: data.checkOut ? new Date(data.checkOut) : undefined,
      status: data.status,
      notes: data.notes,
    },
  });
}

export async function getAttendance(employeeId: string, from?: string, to?: string) {
  const where: Record<string, unknown> = { employeeId };
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, unknown>).gte = new Date(from);
    if (to) (where.date as Record<string, unknown>).lte = new Date(to);
  }

  return prisma.attendance.findMany({
    where,
    orderBy: { date: 'desc' },
    take: 100,
  });
}

export async function getAttendanceSummary(employeeId: string, month?: string) {
  const now = new Date();
  const year = month ? parseInt(month.split('-')[0]) : now.getFullYear();
  const mon = month ? parseInt(month.split('-')[1]) - 1 : now.getMonth();
  const from = new Date(year, mon, 1);
  const to = new Date(year, mon + 1, 1);

  const records = await prisma.attendance.findMany({
    where: { employeeId, date: { gte: from, lt: to } },
  });

  return {
    total: records.length,
    present: records.filter(r => r.status === 'PRESENT').length,
    absent: records.filter(r => r.status === 'ABSENT').length,
    late: records.filter(r => r.status === 'LATE').length,
    halfDay: records.filter(r => r.status === 'HALF_DAY').length,
    onLeave: records.filter(r => r.status === 'ON_LEAVE').length,
  };
}

// ── Shifts ──

export async function createShift(data: CreateShiftInput) {
  return prisma.employeeShift.create({ data });
}

export async function getShifts(employeeId: string) {
  return prisma.employeeShift.findMany({
    where: { employeeId },
    orderBy: { dayOfWeek: 'asc' },
  });
}

export async function deleteShift(id: string) {
  return prisma.employeeShift.delete({ where: { id } });
}
