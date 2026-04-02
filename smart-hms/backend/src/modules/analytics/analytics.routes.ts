import { Router } from 'express';
import { dashboard, trends, peaks, batchPredict } from './analytics.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

router.get('/dashboard', authorize(...PERMISSIONS.analytics.dashboard), dashboard);
router.get('/trends', authorize(...PERMISSIONS.analytics.trends), trends);
router.get('/peaks', authorize(...PERMISSIONS.analytics.peaks), peaks);
router.post('/batch-predict', authorize(...PERMISSIONS.analytics.batchPredict), batchPredict);

export default router;
