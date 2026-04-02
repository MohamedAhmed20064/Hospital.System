import { Request, Response, NextFunction } from 'express';
import { createDoctorReviewSchema, updateDoctorReviewSchema, createPeerReviewSchema } from './evaluation.schema';
import * as evaluationService from './evaluation.service';
import { getPaginationParams } from '../../utils/pagination';

// ── Doctor Reviews ────────────────────────────────────

export async function createReview(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createDoctorReviewSchema.parse(req.body);
    const review = await evaluationService.createDoctorReview(data);
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function listReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const doctorId = req.query.doctorId as string | undefined;
    const result = await evaluationService.getDoctorReviews(params, doctorId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getReview(req: Request, res: Response, next: NextFunction) {
  try {
    const review = await evaluationService.getDoctorReviewById(req.params.id);
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function updateReview(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateDoctorReviewSchema.parse(req.body);
    const review = await evaluationService.updateDoctorReview(req.params.id, data);
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function deleteReview(req: Request, res: Response, next: NextFunction) {
  try {
    await evaluationService.deleteDoctorReview(req.params.id);
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
}

// ── Peer Reviews ──────────────────────────────────────

export async function createPeerReview(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPeerReviewSchema.parse(req.body);
    const review = await evaluationService.createPeerReview(data);
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
}

export async function listPeerReviews(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const doctorId = req.query.doctorId as string | undefined;
    const result = await evaluationService.getPeerReviews(params, doctorId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

// ── Performance ───────────────────────────────────────

export async function getPerformance(req: Request, res: Response, next: NextFunction) {
  try {
    const doctorId = req.params.doctorId;
    const metricType = req.query.metricType as string | undefined;
    const result = await evaluationService.getDoctorPerformance(doctorId, metricType);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function recalculate(req: Request, res: Response, next: NextFunction) {
  try {
    const { doctorId } = req.params;
    const { period, metricType } = req.body;
    if (!period || !metricType) {
      res.status(400).json({ success: false, message: 'period and metricType are required' });
      return;
    }
    const result = await evaluationService.recalculatePerformance(doctorId, period, metricType);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await evaluationService.getDoctorSummary(req.params.doctorId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
