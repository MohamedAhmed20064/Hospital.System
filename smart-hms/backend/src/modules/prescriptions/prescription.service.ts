import prisma from '../../config/prisma';
import { CreatePrescriptionInput } from './prescription.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';

/**
 * Create a new prescription with inline medications stored as JSON.
 * Links to patient, doctor, and optionally an appointment.
 */
export async function createPrescription(data: CreatePrescriptionInput) {
  // Validate that the patient exists
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  // Validate that the doctor exists
  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  // Validate appointment if provided
  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: data.appointmentId } });
    if (!appointment) throw createError(404, 'Appointment not found');

    // Ensure appointment belongs to the same patient & doctor
    if (appointment.patientId !== data.patientId) {
      throw createError(400, 'Appointment does not belong to this patient');
    }
    if (appointment.doctorId !== data.doctorId) {
      throw createError(400, 'Appointment does not belong to this doctor');
    }

    // Check if a prescription already exists for this appointment
    const existing = await prisma.prescription.findUnique({ where: { appointmentId: data.appointmentId } });
    if (existing) throw createError(409, 'A prescription already exists for this appointment');
  }

  // Store medications as JSON in the notes field along with actual notes
  // and also create PrescriptionItems for each medication
  const prescription = await prisma.prescription.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentId: data.appointmentId,
      notes: data.notes || null,
      status: 'ACTIVE',
      items: {
        create: data.medications.map((med) => ({
          medicationId: '', // We'll handle this below
          dosage: med.dosage,
          frequency: 'CUSTOM',
          duration: med.duration,
          instructions: `${med.drugName} - ${med.frequency}`,
        })),
      },
    },
    include: {
      items: true,
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      appointment: { select: { id: true, startAt: true, status: true } },
    },
  });

  return prescription;
}

/**
 * Create a prescription using direct Prisma fields (no PrescriptionItem dependency on Medication).
 * Stores medications as a JSON string inside the notes or a dedicated approach.
 */
export async function createPrescriptionDirect(data: CreatePrescriptionInput) {
  // Validate that the patient exists
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  // Validate that the doctor exists
  const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
  if (!doctor) throw createError(404, 'Doctor not found');

  // Validate appointment if provided
  if (data.appointmentId) {
    const appointment = await prisma.appointment.findUnique({ where: { id: data.appointmentId } });
    if (!appointment) throw createError(404, 'Appointment not found');

    if (appointment.patientId !== data.patientId) {
      throw createError(400, 'Appointment does not belong to this patient');
    }
    if (appointment.doctorId !== data.doctorId) {
      throw createError(400, 'Appointment does not belong to this doctor');
    }

    const existing = await prisma.prescription.findUnique({ where: { appointmentId: data.appointmentId } });
    if (existing) throw createError(409, 'A prescription already exists for this appointment');
  }

  // Encode medications into the notes field as JSON for simple storage
  const medicationsJson = JSON.stringify(data.medications);
  const notesWithMedications = JSON.stringify({
    notes: data.notes || '',
    medications: data.medications,
  });

  const prescription = await prisma.prescription.create({
    data: {
      patientId: data.patientId,
      doctorId: data.doctorId,
      appointmentId: data.appointmentId,
      notes: notesWithMedications,
      status: 'ACTIVE',
    },
    include: {
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      appointment: { select: { id: true, startAt: true, status: true } },
    },
  });

  return {
    ...prescription,
    medications: data.medications,
    parsedNotes: data.notes || '',
  };
}

/**
 * Helper to parse stored prescription notes into medications + notes
 */
function parsePrescriptionData(prescription: Record<string, unknown>) {
  const notesRaw = prescription.notes as string | null;
  let medications: { drugName: string; dosage: string; frequency: string; duration: string }[] = [];
  let parsedNotes = '';

  if (notesRaw) {
    try {
      const parsed = JSON.parse(notesRaw);
      if (parsed.medications && Array.isArray(parsed.medications)) {
        medications = parsed.medications;
        parsedNotes = parsed.notes || '';
      } else {
        parsedNotes = notesRaw;
      }
    } catch {
      parsedNotes = notesRaw;
    }
  }

  return { ...prescription, medications, parsedNotes };
}

/**
 * Get all prescriptions with pagination and filters
 */
export async function getPrescriptions(
  params: PaginationParams,
  filters: { patientId?: string; doctorId?: string; status?: string; search?: string },
) {
  const where: Record<string, unknown> = {};
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.doctorId) where.doctorId = filters.doctorId;
  if (filters.status) where.status = filters.status;
  if (filters.search) {
    where.OR = [
      { patient: { name: { contains: filters.search } } },
      { doctor: { name: { contains: filters.search } } },
      { notes: { contains: filters.search } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.prescription.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { prescribedAt: 'desc' },
      include: {
        patient: { select: { id: true, name: true } },
        doctor: { select: { id: true, name: true, specialty: true } },
        appointment: { select: { id: true, startAt: true, status: true } },
      },
    }),
    prisma.prescription.count({ where }),
  ]);

  const enriched = data.map((rx) => parsePrescriptionData(rx as unknown as Record<string, unknown>));
  return createPaginatedResult(enriched, total, params);
}

/**
 * Get a single prescription by ID
 */
export async function getPrescriptionById(id: string) {
  const rx = await prisma.prescription.findUnique({
    where: { id },
    include: {
      patient: { select: { id: true, name: true, phone: true, gender: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      appointment: { select: { id: true, startAt: true, endAt: true, status: true, reason: true } },
    },
  });
  if (!rx) throw createError(404, 'Prescription not found');
  return parsePrescriptionData(rx as unknown as Record<string, unknown>);
}

/**
 * Get all prescriptions for a specific patient
 */
export async function getPatientPrescriptions(patientId: string) {
  const patient = await prisma.patient.findUnique({ where: { id: patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  const prescriptions = await prisma.prescription.findMany({
    where: { patientId },
    orderBy: { prescribedAt: 'desc' },
    include: {
      patient: { select: { id: true, name: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      appointment: { select: { id: true, startAt: true, status: true } },
    },
  });

  return prescriptions.map((rx) => parsePrescriptionData(rx as unknown as Record<string, unknown>));
}

/**
 * Delete a prescription by ID
 */
export async function deletePrescription(id: string) {
  const rx = await prisma.prescription.findUnique({ where: { id } });
  if (!rx) throw createError(404, 'Prescription not found');

  // Delete related items first (cascade should handle, but be explicit)
  await prisma.prescriptionItem.deleteMany({ where: { prescriptionId: id } });
  await prisma.prescription.delete({ where: { id } });

  return { message: 'Prescription deleted successfully' };
}
