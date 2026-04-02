import { Request, Response, NextFunction } from 'express';
import { createPatientSchema, updatePatientSchema } from './patient.schema';
import * as patientService from './patient.service';
import { getPaginationParams } from '../../utils/pagination';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPatientSchema.parse(req.body);
    const patient = await patientService.createPatient(data);
    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const search = req.query.search as string | undefined;
    const result = await patientService.getPatients(params, search);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const patient = await patientService.getPatientById(req.params.id);
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updatePatientSchema.parse(req.body);
    const patient = await patientService.updatePatient(req.params.id, data);
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
}
