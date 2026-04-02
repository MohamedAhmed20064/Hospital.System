import { Request, Response, NextFunction } from 'express';
import * as medicationService from './medication.service';
import { createMedicationSchema, updateMedicationSchema, createPrescriptionSchema, updatePrescriptionStatusSchema, recordAdherenceSchema } from './medication.schema';
import { getPaginationParams } from '../../utils/pagination';

// ── Medications ──

export async function createMedication(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createMedicationSchema.parse(req.body);
    const med = await medicationService.createMedication(data);
    res.status(201).json({ success: true, data: med });
  } catch (error) { next(error); }
}

export async function listMedications(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const search = req.query.search as string | undefined;
    const result = await medicationService.getMedications(params, search);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getMedication(req: Request, res: Response, next: NextFunction) {
  try {
    const med = await medicationService.getMedicationById(req.params.id);
    res.json({ success: true, data: med });
  } catch (error) { next(error); }
}

export async function updateMedication(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateMedicationSchema.parse(req.body);
    const med = await medicationService.updateMedication(req.params.id, data);
    res.json({ success: true, data: med });
  } catch (error) { next(error); }
}

export async function deleteMedication(req: Request, res: Response, next: NextFunction) {
  try {
    await medicationService.deleteMedication(req.params.id);
    res.json({ success: true, message: 'Medication soft-deleted' });
  } catch (error) { next(error); }
}

// ── Prescriptions ──

export async function createPrescription(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPrescriptionSchema.parse(req.body);
    const rx = await medicationService.createPrescription(data);
    res.status(201).json({ success: true, data: rx });
  } catch (error) { next(error); }
}

export async function listPrescriptions(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      patientId: req.query.patientId as string | undefined,
      doctorId: req.query.doctorId as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await medicationService.getPrescriptions(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getPrescription(req: Request, res: Response, next: NextFunction) {
  try {
    const rx = await medicationService.getPrescriptionById(req.params.id);
    res.json({ success: true, data: rx });
  } catch (error) { next(error); }
}

export async function updatePrescriptionStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = updatePrescriptionStatusSchema.parse(req.body);
    const rx = await medicationService.updatePrescriptionStatus(req.params.id, status);
    res.json({ success: true, data: rx });
  } catch (error) { next(error); }
}

// ── Adherence ──

export async function recordAdherence(req: Request, res: Response, next: NextFunction) {
  try {
    const data = recordAdherenceSchema.parse(req.body);
    const record = await medicationService.recordAdherence(data);
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function adherenceHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const patientId = req.params.patientId;
    const prescriptionItemId = req.query.prescriptionItemId as string | undefined;
    const data = await medicationService.getAdherenceHistory(patientId, prescriptionItemId);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

// ── Patient History ──

export async function patientHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await medicationService.getPatientMedicationHistory(req.params.patientId);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}
