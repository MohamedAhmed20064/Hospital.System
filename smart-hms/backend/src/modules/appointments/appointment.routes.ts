import { Router } from 'express';
import { create, list, getById, update, cancel, complete } from './appointment.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

router.post('/', authorize(...PERMISSIONS.appointments.create), create);
router.get('/', authorize(...PERMISSIONS.appointments.read), list);
router.get('/:id', authorize(...PERMISSIONS.appointments.read), getById);
router.put('/:id', authorize(...PERMISSIONS.appointments.update), update);
router.patch('/:id/cancel', authorize(...PERMISSIONS.appointments.cancel), cancel);
router.patch('/:id/complete', authorize(...PERMISSIONS.appointments.complete), complete);

export default router;
