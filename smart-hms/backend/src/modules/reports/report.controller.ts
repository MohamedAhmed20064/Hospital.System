import { Request, Response, NextFunction } from 'express';
import { createReportSchema } from './report.schema';
import * as reportService from './report.service';
import { getPaginationParams } from '../../utils/pagination';

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createReportSchema.parse(req.body);
    const report = await reportService.createReport(data);
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const patientId = req.query.patientId as string | undefined;
    const result = await reportService.getReports(params, patientId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getReportById(req.params.id);
    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
}
