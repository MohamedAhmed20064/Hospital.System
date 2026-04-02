import prisma from '../../config/prisma';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

export async function getUsers(
  params: PaginationParams,
  filters: { search?: string; role?: string }
) {
  const where: any = {};

  if (filters.search) {
    where.email = { contains: filters.search };
  }

  if (filters.role) {
    where.role = filters.role;
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        employee: {
          select: { name: true, phone: true, department: true, position: true },
        },
        _count: {
          select: { auditLogs: true, accessLogs: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: params.skip,
      take: params.limit,
    }),
    prisma.user.count({ where }),
  ]);

  return createPaginatedResult(users, total, params);
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      employee: {
        select: { name: true, phone: true, department: true, position: true },
      },
      accessLogs: {
        select: { id: true, action: true, resource: true, ipAddress: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: {
        select: { auditLogs: true, accessLogs: true },
      },
    },
  });
}

export async function updateUserRole(id: string, role: string) {
  return prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, email: true, role: true, createdAt: true },
  });
}

export async function deleteUser(id: string) {
  return prisma.user.delete({ where: { id } });
}

export async function getUserStats() {
  const [total, byRole, recentRegistrations] = await Promise.all([
    prisma.user.count(),
    prisma.$queryRawUnsafe<Array<{ role: string; count: number }>>(
      `SELECT role, CAST(COUNT(*) AS INTEGER) as count FROM User GROUP BY role`
    ),
    prisma.user.count({
      where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    }),
  ]);

  return { total, byRole, recentRegistrations };
}
