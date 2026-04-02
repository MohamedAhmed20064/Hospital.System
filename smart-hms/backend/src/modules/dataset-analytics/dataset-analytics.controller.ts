import { Request, Response, NextFunction } from 'express';
import * as service from './dataset-analytics.service';

export async function summary(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getDatasetSummary();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function visitStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getVisitStatusDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function conditions(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getConditionDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function admissionTypes(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getAdmissionTypeDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function genderDist(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getGenderDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function bloodTypes(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getBloodTypeDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function ageGroups(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getAgeGroupDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function billingByCondition(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getBillingByCondition();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function medications(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getMedicationDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function testResults(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getTestResultsDistribution();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function admissionsTrend(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getAdmissionsTrend();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function stayByCondition(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getStayByCondition();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function statusByCondition(req: Request, res: Response, next: NextFunction) {
  try {
    const data = service.getStatusByCondition();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function records(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const search = req.query.search as string | undefined;
    const condition = req.query.condition as string | undefined;
    const status = req.query.status as string | undefined;
    const data = service.getDatasetRecords(page, limit, search, condition, status);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}
