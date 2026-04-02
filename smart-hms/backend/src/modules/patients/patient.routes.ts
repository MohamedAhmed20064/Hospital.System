import { Router } from 'express';
import { create, list, getById, update } from './patient.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

router.post('/', authorize(...PERMISSIONS.patients.write), create);
router.get('/', authorize(...PERMISSIONS.patients.read), list);
router.get('/:id', authorize(...PERMISSIONS.patients.read), getById);
router.put('/:id', authorize(...PERMISSIONS.patients.write), update);

export default router;
