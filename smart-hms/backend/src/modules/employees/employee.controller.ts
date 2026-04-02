import { Request, Response, NextFunction } from 'express';
import * as employeeService from './employee.service';
import { createEmployeeSchema, updateEmployeeSchema, recordAttendanceSchema, createShiftSchema } from './employee.schema';
import { getPaginationParams } from '../../utils/pagination';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createEmployeeSchema.parse(req.body);
    const emp = await employeeService.createEmployee(data);
    res.status(201).json({ success: true, data: emp });
  } catch (error) { next(error); }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      department: req.query.department as string | undefined,
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
    };
    const result = await employeeService.getEmployees(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const emp = await employeeService.getEmployeeById(req.params.id);
    res.json({ success: true, data: emp });
  } catch (error) { next(error); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateEmployeeSchema.parse(req.body);
    const emp = await employeeService.updateEmployee(req.params.id, data);
    res.json({ success: true, data: emp });
  } catch (error) { next(error); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await employeeService.deleteEmployee(req.params.id);
    res.json({ success: true, message: 'Employee soft-deleted' });
  } catch (error) { next(error); }
}

// Attendance
export async function recordAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const data = recordAttendanceSchema.parse(req.body);
    const record = await employeeService.recordAttendance(data);
    res.json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function getAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const data = await employeeService.getAttendance(req.params.employeeId, from, to);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function attendanceSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const month = req.query.month as string | undefined;
    const data = await employeeService.getAttendanceSummary(req.params.employeeId, month);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

// Shifts
export async function createShift(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createShiftSchema.parse(req.body);
    const shift = await employeeService.createShift(data);
    res.status(201).json({ success: true, data: shift });
  } catch (error) { next(error); }
}

export async function getShifts(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await employeeService.getShifts(req.params.employeeId);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function deleteShift(req: Request, res: Response, next: NextFunction) {
  try {
    await employeeService.deleteShift(req.params.id);
    res.json({ success: true, message: 'Shift deleted' });
  } catch (error) { next(error); }
}
