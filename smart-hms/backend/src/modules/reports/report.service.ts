import prisma from '../../config/prisma';
import { CreateReportInput } from './report.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

export async function createReport(data: CreateReportInput) {
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: data.appointmentId } });
    if (!appointment) throw createError(404, 'Appointment not found');

    const existingReport = await prisma.medicalReport.findUnique({
      where: { appointmentId: data.appointmentId },
    });
    if (existingReport) throw createError(409, 'A report already exists for this appointment');
  }

  return prisma.medicalReport.create({
    data,
    include: { patient: true, appointment: true },
  });
}

export async function getReports(params: PaginationParams, patientId?: string) {
  const where = patientId ? { patientId } : {};

  const [data, total] = await Promise.all([
    prisma.medicalReport.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { patient: true },
    }),
    prisma.medicalReport.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getReportById(id: string) {
  const report = await prisma.medicalReport.findUnique({
    where: { id },
    include: { patient: true, appointment: { include: { doctor: true } } },
  });
  if (!report) throw createError(404, 'Report not found');
  return report;
}
