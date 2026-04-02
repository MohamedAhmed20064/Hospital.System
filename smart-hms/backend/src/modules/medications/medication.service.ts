import prisma from '../../config/prisma';
import { CreateMedicationInput, UpdateMedicationInput, CreatePrescriptionInput, RecordAdherenceInput } from './medication.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Medications ──

export async function createMedication(data: CreateMedicationInput) {
  return prisma.medication.create({ data });
}

export async function getMedications(params: PaginationParams, search?: string) {
  const where: Record<string, unknown> = { deletedAt: null };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' as const } },
      { genericName: { contains: search, mode: 'insensitive' as const } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.medication.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { name: 'asc' },
    }),
    prisma.medication.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getMedicationById(id: string) {
  const med = await prisma.medication.findUnique({ where: { id } });
  if (!med || med.deletedAt) throw createError(404, 'Medication not found');
  return med;
}

export async function updateMedication(id: string, data: UpdateMedicationInput) {
  const med = await prisma.medication.findUnique({ where: { id } });
  if (!med || med.deletedAt) throw createError(404, 'Medication not found');
  return prisma.medication.update({ where: { id }, data });
}

export async function deleteMedication(id: string) {
  const med = await prisma.medication.findUnique({ where: { id } });
  if (!med) throw createError(404, 'Medication not found');
  return prisma.medication.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
}

// ── Prescriptions ──

export async function createPrescription(data: CreatePrescriptionInput) {
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');
  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  return prisma.prescription.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentId: data.appointmentId,
      notes: data.notes,
      items: {
        create: data.items.map((item) => ({
          medicationId: item.medicationId,
          dosage: item.dosage,
          frequency: item.frequency,
          duration: item.duration,
          instructions: item.instructions,
          startDate: item.startDate ? new Date(item.startDate) : undefined,
          endDate: item.endDate ? new Date(item.endDate) : undefined,
        })),
      },
    },
    include: {
      items: { include: { medication: true } },
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true } },
    },
  });
}

export async function getPrescriptions(params: PaginationParams, filters: { patientId?: string; doctorId?: string; status?: string }) {
  const where: Record<string, unknown> = {};
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.doctorId) where.doctorId = filters.doctorId;
  if (filters.status) where.status = filters.status;

  const [data, total] = await Promise.all([
    prisma.prescription.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { prescribedAt: 'desc' },
      include: {
        items: { include: { medication: true } },
        patient: { select: { id: true, name: true } },
        doctor: { select: { id: true, name: true } },
      },
    }),
    prisma.prescription.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getPrescriptionById(id: string) {
  const rx = await prisma.prescription.findUnique({
    where: { id },
    include: {
      items: { include: { medication: true, adherenceRecords: { orderBy: { scheduledAt: 'desc' }, take: 30 } } },
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true } },
    },
  });
  if (!rx) throw createError(404, 'Prescription not found');
  return rx;
}

export async function updatePrescriptionStatus(id: string, status: string) {
  const rx = await prisma.prescription.findUnique({ where: { id } });
  if (!rx) throw createError(404, 'Prescription not found');
  return prisma.prescription.update({ where: { id }, data: { status } });
}

// ── Adherence Tracking ──

export async function recordAdherence(data: RecordAdherenceInput) {
  return prisma.medicationAdherence.create({
    data: {
      prescriptionItemId: data.prescriptionItemId,
      patientId: data.patientId,
      scheduledAt: new Date(data.scheduledAt),
      status: data.status,
      takenAt: data.takenAt ? new Date(data.takenAt) : null,
      notes: data.notes,
    },
  });
}

export async function getAdherenceHistory(patientId: string, prescriptionItemId?: string) {
  const where: Record<string, unknown> = { patientId };
  if (prescriptionItemId) where.prescriptionItemId = prescriptionItemId;

  const records = await prisma.medicationAdherence.findMany({
    where,
    orderBy: { scheduledAt: 'desc' },
    take: 100,
    include: {
      prescriptionItem: { include: { medication: true } },
    },
  });

  const total = records.length;
  const taken = records.filter(r => r.status === 'TAKEN' || r.status === 'LATE').length;
  const missed = records.filter(r => r.status === 'MISSED').length;

  return {
    records,
    summary: {
      total,
      taken,
      missed,
      skipped: records.filter(r => r.status === 'SKIPPED').length,
      adherenceRate: total > 0 ? +(taken / total * 100).toFixed(1) : 0,
    },
  };
}

// ── Patient Medication History ──

export async function getPatientMedicationHistory(patientId: string) {
  const prescriptions = await prisma.prescription.findMany({
    where: { patientId },
    orderBy: { prescribedAt: 'desc' },
    include: {
      items: { include: { medication: true } },
      doctor: { select: { id: true, name: true } },
    },
  });

  return prescriptions;
}
