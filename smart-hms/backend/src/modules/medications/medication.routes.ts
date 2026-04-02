import { Router } from 'express';
import {
  createMedication, listMedications, getMedication, updateMedication, deleteMedication,
  createPrescription, listPrescriptions, getPrescription, updatePrescriptionStatus,
  recordAdherence, adherenceHistory, patientHistory,
} from './medication.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

// Medications catalog
router.post('/catalog', authorize(...PERMISSIONS.medications.catalogWrite), createMedication);
router.get('/catalog', authorize(...PERMISSIONS.medications.catalogRead), listMedications);
router.get('/catalog/:id', authorize(...PERMISSIONS.medications.catalogRead), getMedication);
router.put('/catalog/:id', authorize(...PERMISSIONS.medications.catalogWrite), updateMedication);
router.delete('/catalog/:id', authorize(...PERMISSIONS.medications.catalogDelete), deleteMedication);

// Prescriptions
router.post('/prescriptions', authorize(...PERMISSIONS.medications.prescriptionsWrite), createPrescription);
router.get('/prescriptions', authorize(...PERMISSIONS.medications.prescriptionsRead), listPrescriptions);
router.get('/prescriptions/:id', authorize(...PERMISSIONS.medications.prescriptionsRead), getPrescription);
router.patch('/prescriptions/:id/status', authorize(...PERMISSIONS.medications.prescriptionsWrite), updatePrescriptionStatus);

// Adherence
router.post('/adherence', authorize(...PERMISSIONS.medications.adherenceCreate), recordAdherence);
router.get('/adherence/:patientId', authorize(...PERMISSIONS.medications.adherenceRead), adherenceHistory);

// Patient medication history
router.get('/history/:patientId', authorize(...PERMISSIONS.medications.historyRead), patientHistory);

export default router;
