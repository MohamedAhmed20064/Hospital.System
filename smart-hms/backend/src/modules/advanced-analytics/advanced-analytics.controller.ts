import { Request, Response, NextFunction } from 'express';
import * as analyticsService from './advanced-analytics.service';
import { recordFlowSchema } from './advanced-analytics.schema';

export async function hospitalKPIs(req: Request, res: Response, next: NextFunction) {
  try {
    const kpis = await analyticsService.getHospitalKPIs();
    res.json({ success: true, data: kpis });
  } catch (error) { next(error); }
}

export async function recordFlow(req: Request, res: Response, next: NextFunction) {
  try {
    const data = recordFlowSchema.parse(req.body);
    const record = await analyticsService.recordPatientFlow(data);
    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function patientFlow(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = {
      department: req.query.department as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    };
    const data = await analyticsService.getPatientFlow(filters);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function doctorInsights(req: Request, res: Response, next: NextFunction) {
  try {
    const doctorId = req.query.doctorId as string | undefined;
    const data = await analyticsService.getDoctorPerformanceInsights(doctorId);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function revenueAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;
    const data = await analyticsService.getRevenueAnalytics(from, to);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function noShowAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analyticsService.getNoShowAnalysis();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function snapshots(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = {
      type: req.query.type as string | undefined,
      category: req.query.category as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    };
    const data = await analyticsService.getSnapshots(filters);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function generateSnapshot(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analyticsService.generateDailySnapshot();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}
