import { Request, Response, NextFunction } from 'express';
import * as analyticsService from './analytics.service';

export async function dashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await analyticsService.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function trends(req: Request, res: Response, next: NextFunction) {
  try {
    const from = req.query.from
      ? new Date(req.query.from as string)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = req.query.to ? new Date(req.query.to as string) : new Date();
    const data = await analyticsService.getAppointmentTrends(from, to);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function peaks(req: Request, res: Response, next: NextFunction) {
  try {
    const from = (req.query.from as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const to = (req.query.to as string) || new Date().toISOString();
    const data = await analyticsService.getPeakPredictions(from, to);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function batchPredict(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await analyticsService.batchPredictNoshow();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
