import { Router } from 'express';
import {
  summary,
  visitStatus,
  conditions,
  admissionTypes,
  genderDist,
  bloodTypes,
  ageGroups,
  billingByCondition,
  medications,
  testResults,
  admissionsTrend,
  stayByCondition,
  statusByCondition,
  records,
} from './dataset-analytics.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);
router.use(authorize(...PERMISSIONS.datasetAnalytics.read));

router.get('/summary', summary);
router.get('/visit-status', visitStatus);
router.get('/conditions', conditions);
router.get('/admission-types', admissionTypes);
router.get('/gender', genderDist);
router.get('/blood-types', bloodTypes);
router.get('/age-groups', ageGroups);
router.get('/billing-by-condition', billingByCondition);
router.get('/medications', medications);
router.get('/test-results', testResults);
router.get('/admissions-trend', admissionsTrend);
router.get('/stay-by-condition', stayByCondition);
router.get('/status-by-condition', statusByCondition);
router.get('/records', records);

export default router;
