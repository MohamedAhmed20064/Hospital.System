import { Request, Response, NextFunction } from 'express';
import * as prescriptionService from './prescription.service';
import { createPrescriptionSchema } from './prescription.schema';
import { getPaginationParams } from '../../utils/pagination';

/**
 * POST /api/prescriptions
 * Create a new prescription
 */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPrescriptionSchema.parse(req.body);
    const prescription = await prescriptionService.createPrescriptionDirect(data);
    res.status(201).json({ success: true, data: prescription });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/prescriptions
 * Get all prescriptions with pagination & filters
 */
export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      patientId: req.query.patientId as string | undefined,
      doctorId: req.query.doctorId as string | undefined,
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
    };
    const result = await prescriptionService.getPrescriptions(params, filters);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/prescriptions/:id
 * Get a single prescription by ID
 */
export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const prescription = await prescriptionService.getPrescriptionById(req.params.id);
    res.json({ success: true, data: prescription });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/patients/:id/prescriptions
 * Get all prescriptions for a specific patient
 */
export async function getByPatient(req: Request, res: Response, next: NextFunction) {
  try {
    const prescriptions = await prescriptionService.getPatientPrescriptions(req.params.id);
    res.json({ success: true, data: prescriptions });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/prescriptions/:id
 * Delete a prescription
 */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await prescriptionService.deletePrescription(req.params.id);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}
