import prisma from '../../config/prisma';
import { CreateDoctorInput, UpdateDoctorInput, AssignShiftsInput } from './doctor.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

export async function createDoctor(data: CreateDoctorInput) {
  return prisma.doctor.create({ data });
}

export async function getDoctors(params: PaginationParams, specialty?: string) {
  const where = specialty
    ? { specialty: { contains: specialty, mode: 'insensitive' as const } }
    : {};

  const [data, total] = await Promise.all([
    prisma.doctor.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { name: 'asc' },
      include: { shifts: true, _count: { select: { appointments: true } } },
    }),
    prisma.doctor.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getDoctorById(id: string) {
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: { shifts: { orderBy: { dayOfWeek: 'asc' } }, _count: { select: { appointments: true } } },
  });
  if (!doctor) throw createError(404, 'Doctor not found');
  return doctor;
}

export async function updateDoctor(id: string, data: UpdateDoctorInput) {
  const doctor = await prisma.doctor.findUnique({ where: { id } });
  if (!doctor) throw createError(404, 'Doctor not found');
  return prisma.doctor.update({ where: { id }, data });
}

export async function assignShifts(doctorId: string, data: AssignShiftsInput) {
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  // Replace all existing shifts
  await prisma.doctorShift.deleteMany({ where: { doctorId } });

  const shifts = await Promise.all(
    data.shifts.map((shift) =>
      prisma.doctorShift.create({
        data: { ...shift, doctorId },
      })
    )
  );

  return shifts;
}
