import axios from 'axios';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { CreateAppointmentInput, UpdateAppointmentInput } from './appointment.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';
import { logger } from '../../utils/logger';

export async function createAppointment(data: CreateAppointmentInput) {
  const startAt = new Date(data.startAt);
  const endAt = new Date(data.endAt);

  if (endAt <= startAt) {
    throw createError(400, 'End time must be after start time');
  }

  // Verify patient exists
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  // Verify doctor exists and is active
  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');
  if (!doctor.active) throw createError(400, 'Doctor is not currently active');

  // Check for overlapping appointments for the same doctor
  const overlap = await prisma.appointment.findFirst({
    where: {
      doctorId: data.doctorId,
      status: { in: ['SCHEDULED', 'COMPLETED'] },
      AND: [
        { startAt: { lt: endAt } },
        { endAt: { gt: startAt } },
      ],
    },
  });

  if (overlap) {
    throw createError(409, 'Doctor has an overlapping appointment during this time slot');
  }

  // Calculate no-show score from AI service (auto-called on every booking)
  let noshowScore: number | null = null;
  try {
    // Derive patient age from date of birth
    const patientAge = patient.dob
      ? Math.floor((Date.now() - new Date(patient.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : 30;

    // Map patient gender to model encoding: F=1, M=0
    const genderEncoded = patient.gender === 'FEMALE' ? 1 : 0;

    const aiResponse = await axios.post(
      `${env.AI_SERVICE_URL}/predict/noshow`,
      {
        age: patientAge,
        gender: genderEncoded,
        scholarship: 0,
        hipertension: 0,
        diabetes: 0,
        alcoholism: 0,
        sms_received: 1,
      },
      { timeout: 5000 }
    );

    noshowScore = aiResponse.data.probability;
    logger.info(`AI no-show prediction: probability=${noshowScore}, risk=${aiResponse.data.risk_level}`);
  } catch (err) {
    logger.warn('AI service unavailable for no-show prediction, using fallback');
    noshowScore = null;
  }

  const appointment = await prisma.appointment.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      startAt,
      endAt,
      reason: data.reason,
      noshowScore,
    },
    include: { patient: true, doctor: true },
  });

  return appointment;
}

export async function getAppointments(
  params: PaginationParams,
  filters: { doctorId?: string; patientId?: string; from?: string; to?: string; status?: string }
) {
  const where: any = {};

  if (filters.doctorId) where.doctorId = filters.doctorId;
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.status) where.status = filters.status;
  if (filters.from || filters.to) {
    where.startAt = {};
    if (filters.from) where.startAt.gte = new Date(filters.from);
    if (filters.to) where.startAt.lte = new Date(filters.to);
  }

  const [data, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { startAt: 'desc' },
      include: { patient: true, doctor: true },
    }),
    prisma.appointment.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getAppointmentById(id: string) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: true, doctor: true, report: true },
  });
  if (!appointment) throw createError(404, 'Appointment not found');
  return appointment;
}

export async function updateAppointment(id: string, data: UpdateAppointmentInput) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw createError(404, 'Appointment not found');

  // If rescheduling, check overlaps
  if (data.startAt || data.endAt) {
    const startAt = data.startAt ? new Date(data.startAt) : appointment.startAt;
    const endAt = data.endAt ? new Date(data.endAt) : appointment.endAt;

    const overlap = await prisma.appointment.findFirst({
      where: {
        doctorId: appointment.doctorId,
        id: { not: id },
        status: { in: ['SCHEDULED', 'COMPLETED'] },
        AND: [
          { startAt: { lt: endAt } },
          { endAt: { gt: startAt } },
        ],
      },
    });

    if (overlap) {
      throw createError(409, 'Doctor has an overlapping appointment during this time slot');
    }
  }

  return prisma.appointment.update({
    where: { id },
    data: {
      ...(data.status && { status: data.status as any }),
      ...(data.reason !== undefined && { reason: data.reason }),
      ...(data.startAt && { startAt: new Date(data.startAt) }),
      ...(data.endAt && { endAt: new Date(data.endAt) }),
    },
    include: { patient: true, doctor: true },
  });
}

export async function cancelAppointment(id: string) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw createError(404, 'Appointment not found');
  if (appointment.status !== 'SCHEDULED') {
    throw createError(400, 'Only scheduled appointments can be cancelled');
  }

  return prisma.appointment.update({
    where: { id },
    data: { status: 'CANCELLED' },
    include: { patient: true, doctor: true },
  });
}

export async function completeAppointment(id: string) {
  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) throw createError(404, 'Appointment not found');
  if (appointment.status !== 'SCHEDULED') {
    throw createError(400, 'Only scheduled appointments can be completed');
  }

  return prisma.appointment.update({
    where: { id },
    data: { status: 'COMPLETED' },
    include: { patient: true, doctor: true },
  });
}
