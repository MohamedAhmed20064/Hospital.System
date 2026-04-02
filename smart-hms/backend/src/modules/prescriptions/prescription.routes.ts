import { Router } from 'express';
import { create, list, getById, getByPatient, remove } from './prescription.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';

const router = Router();

// All prescription routes require authentication
router.use(authenticate);

// POST /api/prescriptions — Create a new prescription (Doctors & Admins)
router.post('/', authorize('ADMIN', 'DOCTOR'), create);

// GET /api/prescriptions — List all prescriptions (Doctors & Admins)
router.get('/', authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'), list);

// GET /api/prescriptions/:id — Get prescription details (Doctors & Admins)
router.get('/:id', authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'), getById);

// DELETE /api/prescriptions/:id — Delete a prescription (Admins only)
router.delete('/:id', authorize('ADMIN'), remove);

export default router;

// Patient prescriptions route is registered separately in app.ts
export { getByPatient };
