import prisma from '../../config/prisma';
import { CreatePatientInput, UpdatePatientInput } from './patient.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

export async function createPatient(data: CreatePatientInput) {
  const existing = await prisma.patient.findUnique({ where: { nationalId: data.nationalId } });
  if (existing) {
    throw createError(409, 'Patient with this National ID already exists');
  }

  return prisma.patient.create({
    data: {
      ...data,
      dob: new Date(data.dob),
    },
  });
}

export async function getPatients(params: PaginationParams, search?: string) {
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { nationalId: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};

  const [data, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { appointments: true, medicalReports: true } } },
    }),
    prisma.patient.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getPatientById(id: string) {
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      appointments: { orderBy: { startAt: 'desc' }, take: 10, include: { doctor: true } },
      medicalReports: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });
  if (!patient) throw createError(404, 'Patient not found');
  return patient;
}

export async function updatePatient(id: string, data: UpdatePatientInput) {
  const patient = await prisma.patient.findUnique({ where: { id } });
  if (!patient) throw createError(404, 'Patient not found');

  if (data.nationalId && data.nationalId !== patient.nationalId) {
    const existing = await prisma.patient.findUnique({ where: { nationalId: data.nationalId } });
    if (existing) throw createError(409, 'National ID already in use');
  }

  return prisma.patient.update({
    where: { id },
    data: {
      ...data,
      ...(data.dob && { dob: new Date(data.dob) }),
    },
  });
}
