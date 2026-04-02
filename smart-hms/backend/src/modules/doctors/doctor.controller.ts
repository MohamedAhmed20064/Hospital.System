import { Request, Response, NextFunction } from 'express';
import { createDoctorSchema, updateDoctorSchema, assignShiftsSchema } from './doctor.schema';
import * as doctorService from './doctor.service';
import { getPaginationParams } from '../../utils/pagination';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createDoctorSchema.parse(req.body);
    const doctor = await doctorService.createDoctor(data);
    res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const specialty = req.query.specialty as string | undefined;
    const result = await doctorService.getDoctors(params, specialty);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const doctor = await doctorService.getDoctorById(req.params.id);
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateDoctorSchema.parse(req.body);
    const doctor = await doctorService.updateDoctor(req.params.id, data);
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
}

export async function assignShifts(req: Request, res: Response, next: NextFunction) {
  try {
    const data = assignShiftsSchema.parse(req.body);
    const shifts = await doctorService.assignShifts(req.params.id, data);
    res.json({ success: true, data: shifts });
  } catch (error) {
    next(error);
  }
}
