import { Router } from 'express';
import { hospitalKPIs, recordFlow, patientFlow, doctorInsights, revenueAnalytics, noShowAnalysis, snapshots, generateSnapshot } from './advanced-analytics.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

router.get('/kpis', authorize(...PERMISSIONS.advancedAnalytics.kpis), hospitalKPIs);
router.get('/patient-flow', authorize(...PERMISSIONS.advancedAnalytics.patientFlowRead), patientFlow);
router.post('/patient-flow', authorize(...PERMISSIONS.advancedAnalytics.patientFlowWrite), recordFlow);
router.get('/doctor-insights', authorize(...PERMISSIONS.advancedAnalytics.doctorInsights), doctorInsights);
router.get('/revenue', authorize(...PERMISSIONS.advancedAnalytics.revenue), revenueAnalytics);
router.get('/noshow-analysis', authorize(...PERMISSIONS.advancedAnalytics.noshowAnalysis), noShowAnalysis);
router.get('/snapshots', authorize(...PERMISSIONS.advancedAnalytics.snapshotsRead), snapshots);
router.post('/snapshots/generate', authorize(...PERMISSIONS.advancedAnalytics.snapshotsGenerate), generateSnapshot);

export default router;
