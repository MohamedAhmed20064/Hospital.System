import { Router } from 'express';
import { create, list, getById, update, assignShifts } from './doctor.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

router.post('/', authorize(...PERMISSIONS.doctors.write), create);
router.get('/', authorize(...PERMISSIONS.doctors.read), list);
router.get('/:id', authorize(...PERMISSIONS.doctors.read), getById);
router.put('/:id', authorize(...PERMISSIONS.doctors.write), update);
router.put('/:id/shifts', authorize(...PERMISSIONS.doctors.write), assignShifts);

export default router;
