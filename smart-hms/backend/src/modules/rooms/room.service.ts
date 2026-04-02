/**
 * Room Management Module — Service Layer
 * ========================================
 * Part of the Hospital Room Management System (Module 11).
 * Business logic for room CRUD, patient assignment, and analytics.
 */

import prisma from '../../config/prisma';
import { CreateRoomInput, UpdateRoomInput, AssignPatientInput, DischargePatientInput } from './room.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Room CRUD ──

export async function createRoom(data: CreateRoomInput) {
  const existing = await prisma.hospitalRoom.findUnique({ where: { roomNumber: data.roomNumber } });
  if (existing) {
    throw createError(409, 'Room with this number already exists');
  }

  return prisma.hospitalRoom.create({ data });
}

export async function getRooms(params: PaginationParams, filters?: { search?: string; status?: string; roomType?: string; floor?: number }) {
  const where: any = {};

  if (filters?.search) {
    where.roomNumber = { contains: filters.search, mode: 'insensitive' };
  }
  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.roomType) {
    where.roomType = filters.roomType;
  }
  if (filters?.floor !== undefined) {
    where.floor = filters.floor;
  }

  const [data, total] = await Promise.all([
    prisma.hospitalRoom.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { roomNumber: 'asc' },
      include: {
        assignments: {
          where: { assignmentStatus: 'ACTIVE' },
          include: { patient: { select: { id: true, name: true, nationalId: true } } },
        },
      },
    }),
    prisma.hospitalRoom.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getAllRooms() {
  return prisma.hospitalRoom.findMany({
    orderBy: { roomNumber: 'asc' },
    include: {
      assignments: {
        where: { assignmentStatus: 'ACTIVE' },
        include: { patient: { select: { id: true, name: true, nationalId: true } } },
      },
    },
  });
}

export async function getRoomById(id: string) {
  const room = await prisma.hospitalRoom.findUnique({
    where: { id },
    include: {
      assignments: {
        orderBy: { admissionDate: 'desc' },
        include: { patient: { select: { id: true, name: true, nationalId: true, phone: true, gender: true } } },
      },
    },
  });
  if (!room) throw createError(404, 'Room not found');
  return room;
}

export async function updateRoom(id: string, data: UpdateRoomInput) {
  const room = await prisma.hospitalRoom.findUnique({ where: { id } });
  if (!room) throw createError(404, 'Room not found');

  if (data.roomNumber && data.roomNumber !== room.roomNumber) {
    const existing = await prisma.hospitalRoom.findUnique({ where: { roomNumber: data.roomNumber } });
    if (existing) throw createError(409, 'Room number already in use');
  }

  return prisma.hospitalRoom.update({ where: { id }, data });
}

export async function updateRoomStatus(id: string, status: string) {
  const room = await prisma.hospitalRoom.findUnique({ where: { id } });
  if (!room) throw createError(404, 'Room not found');

  return prisma.hospitalRoom.update({ where: { id }, data: { status } });
}

export async function deleteRoom(id: string) {
  const room = await prisma.hospitalRoom.findUnique({
    where: { id },
    include: { assignments: { where: { assignmentStatus: 'ACTIVE' } } },
  });
  if (!room) throw createError(404, 'Room not found');
  if (room.assignments.length > 0) {
    throw createError(400, 'Cannot delete room with active patient assignments');
  }

  return prisma.hospitalRoom.delete({ where: { id } });
}

// ── Patient Assignment ──

export async function assignPatient(data: AssignPatientInput) {
  // Verify the room exists and is available
  const room = await prisma.hospitalRoom.findUnique({
    where: { id: data.roomId },
    include: { assignments: { where: { assignmentStatus: 'ACTIVE' } } },
  });
  if (!room) throw createError(404, 'Room not found');
  if (room.status !== 'AVAILABLE') {
    throw createError(400, `Room is currently ${room.status.toLowerCase()}`);
  }
  if (room.assignments.length >= room.capacity) {
    throw createError(400, 'Room is at full capacity');
  }

  // Verify patient exists
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  // Check if patient already has an active room assignment
  const existingAssignment = await prisma.roomAssignment.findFirst({
    where: { patientId: data.patientId, assignmentStatus: 'ACTIVE' },
  });
  if (existingAssignment) {
    throw createError(400, 'Patient already has an active room assignment');
  }

  // Create assignment and update room status in a transaction
  const [assignment] = await prisma.$transaction([
    prisma.roomAssignment.create({
      data: {
        patientId: data.patientId,
        roomId: data.roomId,
        admissionDate: data.admissionDate ? new Date(data.admissionDate) : new Date(),
      },
      include: {
        patient: { select: { id: true, name: true, nationalId: true } },
        room: true,
      },
    }),
    prisma.hospitalRoom.update({
      where: { id: data.roomId },
      data: { status: 'OCCUPIED' },
    }),
  ]);

  return assignment;
}

export async function dischargePatient(assignmentId: string, data: DischargePatientInput) {
  const assignment = await prisma.roomAssignment.findUnique({
    where: { id: assignmentId },
    include: { room: true },
  });
  if (!assignment) throw createError(404, 'Assignment not found');
  if (assignment.assignmentStatus === 'DISCHARGED') {
    throw createError(400, 'Patient already discharged');
  }

  // Check if the room has other active assignments after this discharge
  const otherActiveAssignments = await prisma.roomAssignment.count({
    where: {
      roomId: assignment.roomId,
      assignmentStatus: 'ACTIVE',
      id: { not: assignmentId },
    },
  });

  const newRoomStatus = otherActiveAssignments > 0 ? 'OCCUPIED' : (data.roomStatus || 'CLEANING');

  const [updatedAssignment] = await prisma.$transaction([
    prisma.roomAssignment.update({
      where: { id: assignmentId },
      data: {
        assignmentStatus: 'DISCHARGED',
        dischargeDate: data.dischargeDate ? new Date(data.dischargeDate) : new Date(),
      },
      include: {
        patient: { select: { id: true, name: true, nationalId: true } },
        room: true,
      },
    }),
    prisma.hospitalRoom.update({
      where: { id: assignment.roomId },
      data: { status: newRoomStatus },
    }),
  ]);

  return updatedAssignment;
}

export async function getAssignments(params: PaginationParams, filters?: { status?: string; roomId?: string; patientId?: string }) {
  const where: any = {};

  if (filters?.status) {
    where.assignmentStatus = filters.status;
  }
  if (filters?.roomId) {
    where.roomId = filters.roomId;
  }
  if (filters?.patientId) {
    where.patientId = filters.patientId;
  }

  const [data, total] = await Promise.all([
    prisma.roomAssignment.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { admissionDate: 'desc' },
      include: {
        patient: { select: { id: true, name: true, nationalId: true, phone: true } },
        room: { select: { id: true, roomNumber: true, roomType: true, floor: true } },
      },
    }),
    prisma.roomAssignment.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Room Statistics & Analytics ──

export async function getRoomStatistics() {
  const [total, available, occupied, cleaning, maintenance] = await Promise.all([
    prisma.hospitalRoom.count(),
    prisma.hospitalRoom.count({ where: { status: 'AVAILABLE' } }),
    prisma.hospitalRoom.count({ where: { status: 'OCCUPIED' } }),
    prisma.hospitalRoom.count({ where: { status: 'CLEANING' } }),
    prisma.hospitalRoom.count({ where: { status: 'MAINTENANCE' } }),
  ]);

  return { total, available, occupied, cleaning, maintenance };
}

export async function getRoomAnalytics() {
  // Room type distribution
  const rooms = await prisma.hospitalRoom.findMany({
    select: { roomType: true, status: true },
  });

  const typeDistribution: Record<string, number> = {};
  rooms.forEach((r) => {
    typeDistribution[r.roomType] = (typeDistribution[r.roomType] || 0) + 1;
  });

  // Recent admissions (last 30 days, grouped by day)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentAssignments = await prisma.roomAssignment.findMany({
    where: { admissionDate: { gte: thirtyDaysAgo } },
    select: { admissionDate: true },
    orderBy: { admissionDate: 'asc' },
  });

  const dailyAdmissions: Record<string, number> = {};
  recentAssignments.forEach((a) => {
    const day = a.admissionDate.toISOString().slice(0, 10);
    dailyAdmissions[day] = (dailyAdmissions[day] || 0) + 1;
  });

  // Occupancy rate
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.status === 'OCCUPIED').length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  // Status distribution
  const statusDistribution: Record<string, number> = {};
  rooms.forEach((r) => {
    statusDistribution[r.status] = (statusDistribution[r.status] || 0) + 1;
  });

  return {
    typeDistribution,
    dailyAdmissions,
    occupancyRate,
    statusDistribution,
    totalRooms,
    occupiedRooms,
  };
}
