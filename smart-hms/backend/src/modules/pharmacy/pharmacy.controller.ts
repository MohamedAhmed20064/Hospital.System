/**
 * Pharmacy Module — Controller Layer
 * ====================================
 * Request handling for drug inventory, dispensing, and analytics.
 * Part of Pharmacy Management System (Module 12).
 */
import { Request, Response, NextFunction } from 'express';
import * as pharmacyService from './pharmacy.service';
import {
  createDrugSchema,
  updateDrugSchema,
  restockDrugSchema,
  createPharmacyPrescriptionSchema,
} from './pharmacy.schema';
import { getPaginationParams } from '../../utils/pagination';

// ── Drug CRUD ──

export async function createDrug(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createDrugSchema.parse(req.body);
    const drug = await pharmacyService.createDrug(data);
    res.status(201).json({ success: true, data: drug });
  } catch (error) {
    next(error);
  }
}

export async function updateDrug(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateDrugSchema.parse(req.body);
    const drug = await pharmacyService.updateDrug(req.params.id, data);
    res.json({ success: true, data: drug });
  } catch (error) {
    next(error);
  }
}

export async function deleteDrug(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pharmacyService.deleteDrug(req.params.id);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getDrugById(req: Request, res: Response, next: NextFunction) {
  try {
    const drug = await pharmacyService.getDrugById(req.params.id);
    res.json({ success: true, data: drug });
  } catch (error) {
    next(error);
  }
}

export async function getDrugs(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      category: req.query.category as string | undefined,
      search: req.query.search as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await pharmacyService.getDrugs(params, filters);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function restockDrug(req: Request, res: Response, next: NextFunction) {
  try {
    const { quantity } = restockDrugSchema.parse(req.body);
    const drug = await pharmacyService.restockDrug(req.params.id, quantity);
    res.json({ success: true, data: drug });
  } catch (error) {
    next(error);
  }
}

// ── Pharmacy Prescriptions & Dispensing ──

export async function createPharmacyPrescription(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPharmacyPrescriptionSchema.parse(req.body);
    const rx = await pharmacyService.createPharmacyPrescription(data);
    res.status(201).json({ success: true, data: rx });
  } catch (error) {
    next(error);
  }
}

export async function getPharmacyPrescriptions(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      status: req.query.status as string | undefined,
      patientId: req.query.patientId as string | undefined,
      search: req.query.search as string | undefined,
    };
    const result = await pharmacyService.getPharmacyPrescriptions(params, filters);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function getPharmacyPrescriptionById(req: Request, res: Response, next: NextFunction) {
  try {
    const rx = await pharmacyService.getPharmacyPrescriptionById(req.params.id);
    res.json({ success: true, data: rx });
  } catch (error) {
    next(error);
  }
}

export async function dispenseItem(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pharmacyService.dispenseItem(req.params.id, req.params.itemId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function dispenseAll(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await pharmacyService.dispenseAll(req.params.id);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

// ── Analytics & Stats ──

export async function getPharmacyStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await pharmacyService.getPharmacyStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function getLowStockDrugs(req: Request, res: Response, next: NextFunction) {
  try {
    const drugs = await pharmacyService.getLowStockDrugs();
    res.json({ success: true, data: drugs });
  } catch (error) {
    next(error);
  }
}

export async function getExpiredDrugs(req: Request, res: Response, next: NextFunction) {
  try {
    const drugs = await pharmacyService.getExpiredDrugs();
    res.json({ success: true, data: drugs });
  } catch (error) {
    next(error);
  }
}

export async function getPharmacyAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const analytics = await pharmacyService.getPharmacyAnalytics();
    res.json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
}
