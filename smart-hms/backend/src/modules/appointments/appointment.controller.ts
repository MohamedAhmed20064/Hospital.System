import { Request, Response, NextFunction } from 'express';
import { createAppointmentSchema, updateAppointmentSchema } from './appointment.schema';
import * as appointmentService from './appointment.service';
import { getPaginationParams } from '../../utils/pagination';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createAppointmentSchema.parse(req.body);
    const appointment = await appointmentService.createAppointment(data);
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      doctorId: req.query.doctorId as string | undefined,
      patientId: req.query.patientId as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await appointmentService.getAppointments(params, filters);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const appointment = await appointmentService.getAppointmentById(req.params.id);
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateAppointmentSchema.parse(req.body);
    const appointment = await appointmentService.updateAppointment(req.params.id, data);
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction) {
  try {
    const appointment = await appointmentService.cancelAppointment(req.params.id);
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function complete(req: Request, res: Response, next: NextFunction) {
  try {
    const appointment = await appointmentService.completeAppointment(req.params.id);
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
}
