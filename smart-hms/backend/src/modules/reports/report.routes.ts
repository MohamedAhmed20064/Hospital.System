import { Router } from 'express';
import { create, list, getById } from './report.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

router.post('/', authorize(...PERMISSIONS.reports.create), create);
router.get('/', authorize(...PERMISSIONS.reports.read), list);
router.get('/:id', authorize(...PERMISSIONS.reports.read), getById);

export default router;
