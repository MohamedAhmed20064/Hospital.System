import prisma from '../../config/prisma';
import { LogAccessInput, CreateRoomInput, UpdateRoomInput, RecordRoomAccessInput } from './security.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Access Logs ──

export async function logAccess(userId: string, data: LogAccessInput) {
  return prisma.accessLog.create({
    data: { userId, ...data },
  });
}

export async function getAccessLogs(
  params: PaginationParams,
  filters: { userId?: string; action?: string; resource?: string; from?: string; to?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.userId) where.userId = filters.userId;
  if (filters.action) where.action = filters.action;
  if (filters.resource) where.resource = filters.resource;
  if (filters.from || filters.to) {
    where.createdAt = {};
    if (filters.from) (where.createdAt as Record<string, unknown>).gte = new Date(filters.from);
    if (filters.to) (where.createdAt as Record<string, unknown>).lte = new Date(filters.to);
  }

  const [data, total] = await Promise.all([
    prisma.accessLog.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, email: true, role: true } } },
    }),
    prisma.accessLog.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Audit History (existing AuditLog) ──

export async function getAuditHistory(
  params: PaginationParams,
  filters: { actorUserId?: string; entity?: string; action?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.actorUserId) where.actorUserId = filters.actorUserId;
  if (filters.entity) where.entity = filters.entity;
  if (filters.action) where.action = filters.action;

  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { id: true, email: true, role: true } } },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Rooms ──

export async function createRoom(data: CreateRoomInput) {
  const existing = await prisma.room.findUnique({ where: { roomNumber: data.roomNumber } });
  if (existing) throw createError(409, 'Room number already exists');
  return prisma.room.create({ data });
}

export async function getRooms(filters?: { type?: string; restricted?: boolean }) {
  const where: Record<string, unknown> = { active: true };
  if (filters?.type) where.type = filters.type;
  if (filters?.restricted !== undefined) where.restricted = filters.restricted;

  return prisma.room.findMany({ where, orderBy: { roomNumber: 'asc' } });
}

export async function getRoomById(id: string) {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) throw createError(404, 'Room not found');
  return room;
}

export async function updateRoom(id: string, data: UpdateRoomInput) {
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) throw createError(404, 'Room not found');
  return prisma.room.update({ where: { id }, data });
}

// ── Room Access ──

export async function recordRoomAccess(data: RecordRoomAccessInput) {
  const room = await prisma.room.findUnique({ where: { id: data.roomId } });
  if (!room) throw createError(404, 'Room not found');
  const employee = await prisma.employee.findUnique({ where: { id: data.employeeId } });
  if (!employee) throw createError(404, 'Employee not found');

  return prisma.roomAccess.create({ data });
}

export async function getRoomAccessHistory(
  params: PaginationParams,
  filters: { roomId?: string; employeeId?: string; from?: string; to?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.roomId) where.roomId = filters.roomId;
  if (filters.employeeId) where.employeeId = filters.employeeId;
  if (filters.from || filters.to) {
    where.timestamp = {};
    if (filters.from) (where.timestamp as Record<string, unknown>).gte = new Date(filters.from);
    if (filters.to) (where.timestamp as Record<string, unknown>).lte = new Date(filters.to);
  }

  const [data, total] = await Promise.all([
    prisma.roomAccess.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { timestamp: 'desc' },
      include: {
        employee: { select: { id: true, name: true, department: true } },
        room: { select: { id: true, name: true, roomNumber: true } },
      },
    }),
    prisma.roomAccess.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}
