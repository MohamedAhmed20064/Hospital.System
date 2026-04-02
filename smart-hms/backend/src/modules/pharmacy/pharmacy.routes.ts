/**
 * Pharmacy Module — Routes
 * =========================
 * API endpoints for the Pharmacy Management System (Module 12).
 * 
 * Drug Inventory:
 *   POST   /api/pharmacy/drugs           — Create a new drug
 *   GET    /api/pharmacy/drugs           — List all drugs (paginated, filterable)
 *   GET    /api/pharmacy/drugs/:id       — Get drug details
 *   PUT    /api/pharmacy/drugs/:id       — Update a drug
 *   DELETE /api/pharmacy/drugs/:id       — Delete a drug
 *   POST   /api/pharmacy/drugs/:id/restock — Restock a drug
 *
 * Prescriptions & Dispensing:
 *   POST   /api/pharmacy/prescriptions              — Create pharmacy prescription
 *   GET    /api/pharmacy/prescriptions              — List prescriptions
 *   GET    /api/pharmacy/prescriptions/:id          — Get prescription details
 *   POST   /api/pharmacy/prescriptions/:id/dispense/:itemId — Dispense single item
 *   POST   /api/pharmacy/prescriptions/:id/dispense-all    — Dispense all items
 *
 * Analytics & Alerts:
 *   GET    /api/pharmacy/stats           — Dashboard statistics
 *   GET    /api/pharmacy/low-stock       — Low stock drugs
 *   GET    /api/pharmacy/expired         — Expired drugs
 *   GET    /api/pharmacy/analytics       — Analytics data (charts)
 */
import { Router } from 'express';
import {
  createDrug,
  updateDrug,
  deleteDrug,
  getDrugById,
  getDrugs,
  restockDrug,
  createPharmacyPrescription,
  getPharmacyPrescriptions,
  getPharmacyPrescriptionById,
  dispenseItem,
  dispenseAll,
  getPharmacyStats,
  getLowStockDrugs,
  getExpiredDrugs,
  getPharmacyAnalytics,
} from './pharmacy.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';

const router = Router();

// All pharmacy routes require authentication
router.use(authenticate);

// ── Drug Inventory ──
router.post('/drugs', authorize('ADMIN', 'PHARMACIST'), createDrug);
router.get('/drugs', authorize('ADMIN', 'PHARMACIST', 'DOCTOR'), getDrugs);
router.get('/drugs/:id', authorize('ADMIN', 'PHARMACIST', 'DOCTOR'), getDrugById);
router.put('/drugs/:id', authorize('ADMIN', 'PHARMACIST'), updateDrug);
router.delete('/drugs/:id', authorize('ADMIN'), deleteDrug);
router.post('/drugs/:id/restock', authorize('ADMIN', 'PHARMACIST'), restockDrug);

// ── Pharmacy Prescriptions ──
router.post('/prescriptions', authorize('ADMIN', 'PHARMACIST', 'DOCTOR'), createPharmacyPrescription);
router.get('/prescriptions', authorize('ADMIN', 'PHARMACIST', 'DOCTOR'), getPharmacyPrescriptions);
router.get('/prescriptions/:id', authorize('ADMIN', 'PHARMACIST', 'DOCTOR'), getPharmacyPrescriptionById);

// ── Dispensing ──
router.post('/prescriptions/:id/dispense/:itemId', authorize('ADMIN', 'PHARMACIST'), dispenseItem);
router.post('/prescriptions/:id/dispense-all', authorize('ADMIN', 'PHARMACIST'), dispenseAll);

// ── Analytics & Alerts ──
router.get('/stats', authorize('ADMIN', 'PHARMACIST'), getPharmacyStats);
router.get('/low-stock', authorize('ADMIN', 'PHARMACIST'), getLowStockDrugs);
router.get('/expired', authorize('ADMIN', 'PHARMACIST'), getExpiredDrugs);
router.get('/analytics', authorize('ADMIN', 'PHARMACIST'), getPharmacyAnalytics);

export default router;
