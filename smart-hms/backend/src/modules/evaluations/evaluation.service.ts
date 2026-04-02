import prisma from '../../config/prisma';
import { CreateDoctorReviewInput, UpdateDoctorReviewInput, CreatePeerReviewInput } from './evaluation.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

// ── Doctor Reviews ────────────────────────────────────

export async function createDoctorReview(data: CreateDoctorReviewInput) {
  const [patient, doctor] = await Promise.all([
    prisma.patient.findUnique({ where: { id: data.patientId } }),
    prisma.doctor.findUnique({ where: { id: data.doctorId } }),
  ]);
  if (!patient) throw createError(404, 'Patient not found');
  if (!doctor) throw createError(404, 'Doctor not found');

  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: data.appointmentId } });
    if (!appointment) throw createError(404, 'Appointment not found');

    const existingReview = await prisma.doctorReview.findUnique({ where: { appointmentId: data.appointmentId } });
    if (existingReview) throw createError(409, 'A review already exists for this appointment');
  }

  return prisma.doctorReview.create({
    data,
    include: { patient: { select: { id: true, name: true } }, doctor: { select: { id: true, name: true, specialty: true } } },
  });
}

export async function getDoctorReviews(params: PaginationParams, doctorId?: string) {
  const where = doctorId ? { doctorId } : {};

  const [data, total] = await Promise.all([
    prisma.doctorReview.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        patient: { select: { id: true, name: true } },
        doctor: { select: { id: true, name: true, specialty: true } },
      },
    }),
    prisma.doctorReview.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getDoctorReviewById(id: string) {
  const review = await prisma.doctorReview.findUnique({
    where: { id },
    include: {
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      appointment: true,
    },
  });
  if (!review) throw createError(404, 'Review not found');
  return review;
}

export async function updateDoctorReview(id: string, data: UpdateDoctorReviewInput) {
  const review = await prisma.doctorReview.findUnique({ where: { id } });
  if (!review) throw createError(404, 'Review not found');

  return prisma.doctorReview.update({
    where: { id },
    data,
    include: {
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
    },
  });
}

export async function deleteDoctorReview(id: string) {
  const review = await prisma.doctorReview.findUnique({ where: { id } });
  if (!review) throw createError(404, 'Review not found');
  return prisma.doctorReview.delete({ where: { id } });
}

// ── Peer Reviews ──────────────────────────────────────

export async function createPeerReview(data: CreatePeerReviewInput) {
  if (data.reviewerId === data.reviewedDoctorId) {
    throw createError(400, 'A doctor cannot review themselves');
  }

  const [reviewer, reviewed] = await Promise.all([
    prisma.doctor.findUnique({ where: { id: data.reviewerId } }),
    prisma.doctor.findUnique({ where: { id: data.reviewedDoctorId } }),
  ]);
  if (!reviewer) throw createError(404, 'Reviewer doctor not found');
  if (!reviewed) throw createError(404, 'Reviewed doctor not found');

  const existing = await prisma.peerReview.findUnique({
    where: { reviewerId_reviewedDoctorId_period: { reviewerId: data.reviewerId, reviewedDoctorId: data.reviewedDoctorId, period: data.period } },
  });
  if (existing) throw createError(409, 'Peer review already exists for this period');

  return prisma.peerReview.create({
    data,
    include: {
      reviewer: { select: { id: true, name: true, specialty: true } },
      reviewedDoctor: { select: { id: true, name: true, specialty: true } },
    },
  });
}

export async function getPeerReviews(params: PaginationParams, doctorId?: string) {
  const where = doctorId ? { reviewedDoctorId: doctorId } : {};

  const [data, total] = await Promise.all([
    prisma.peerReview.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: { select: { id: true, name: true, specialty: true } },
        reviewedDoctor: { select: { id: true, name: true, specialty: true } },
      },
    }),
    prisma.peerReview.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Performance Metrics ───────────────────────────────

export async function getDoctorPerformance(doctorId: string, metricType?: string) {
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  const where = metricType ? { doctorId, metricType } : { doctorId };
  const metrics = await prisma.doctorPerformanceMetric.findMany({
    where,
    orderBy: { period: 'desc' },
    take: 12,
  });

  return { doctor: { id: doctor.id, name: doctor.name, specialty: doctor.specialty }, metrics };
}

export async function recalculatePerformance(doctorId: string, period: string, metricType: string) {
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  // Calculate patient reviews aggregation
  const patientReviews = await prisma.doctorReview.aggregate({
    where: { doctorId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  // Calculate peer reviews aggregation
  const peerReviews = await prisma.peerReview.aggregate({
    where: { reviewedDoctorId: doctorId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  // Calculate appointment stats
  const [totalAppts, completedAppts, noshowAppts] = await Promise.all([
    prisma.appointment.count({ where: { doctorId } }),
    prisma.appointment.count({ where: { doctorId, status: 'COMPLETED' } }),
    prisma.appointment.count({ where: { doctorId, status: 'NO_SHOW' } }),
  ]);

  const completionRate = totalAppts > 0 ? completedAppts / totalAppts : 0;
  const noshowRate = totalAppts > 0 ? noshowAppts / totalAppts : 0;

  return prisma.doctorPerformanceMetric.upsert({
    where: { doctorId_period_metricType: { doctorId, period, metricType } },
    update: {
      avgPatientRating: patientReviews._avg.rating || 0,
      avgPeerRating: peerReviews._avg.rating || 0,
      totalPatientReviews: patientReviews._count.rating,
      totalPeerReviews: peerReviews._count.rating,
      appointmentsCount: totalAppts,
      completionRate,
      noshowRate,
    },
    create: {
      doctorId,
      period,
      metricType,
      avgPatientRating: patientReviews._avg.rating || 0,
      avgPeerRating: peerReviews._avg.rating || 0,
      totalPatientReviews: patientReviews._count.rating,
      totalPeerReviews: peerReviews._count.rating,
      appointmentsCount: totalAppts,
      completionRate,
      noshowRate,
    },
  });
}

export async function getDoctorSummary(doctorId: string) {
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  const [patientReviewAgg, peerReviewAgg, totalAppointments, recentReviews] = await Promise.all([
    prisma.doctorReview.aggregate({
      where: { doctorId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.peerReview.aggregate({
      where: { reviewedDoctorId: doctorId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.appointment.count({ where: { doctorId } }),
    prisma.doctorReview.findMany({
      where: { doctorId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { patient: { select: { id: true, name: true } } },
    }),
  ]);

  return {
    doctor: { id: doctor.id, name: doctor.name, specialty: doctor.specialty },
    summary: {
      avgPatientRating: patientReviewAgg._avg.rating || 0,
      totalPatientReviews: patientReviewAgg._count.rating,
      avgPeerRating: peerReviewAgg._avg.rating || 0,
      totalPeerReviews: peerReviewAgg._count.rating,
      totalAppointments,
    },
    recentReviews,
  };
}
