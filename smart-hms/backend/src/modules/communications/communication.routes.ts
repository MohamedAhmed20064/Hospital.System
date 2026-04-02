import { Router } from 'express';
import {
  send, sendBulk, list, getById, conversation,
  createTemplate, listTemplates, updateTemplate, deleteTemplate,
  stats,
} from './communication.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

// Messages
router.post('/send', authorize(...PERMISSIONS.communications.send), send);
router.post('/send-bulk', authorize(...PERMISSIONS.communications.sendBulk), sendBulk);
router.get('/', authorize(...PERMISSIONS.communications.list), list);
router.get('/stats', authorize(...PERMISSIONS.communications.stats), stats);
router.get('/conversation/:patientId', authorize(...PERMISSIONS.communications.conversation), conversation);
router.get('/:id', authorize(...PERMISSIONS.communications.read), getById);

// Templates
router.post('/templates', authorize(...PERMISSIONS.communications.templatesWrite), createTemplate);
router.get('/templates', authorize(...PERMISSIONS.communications.templatesRead), listTemplates);
router.put('/templates/:id', authorize(...PERMISSIONS.communications.templatesWrite), updateTemplate);
router.delete('/templates/:id', authorize(...PERMISSIONS.communications.templatesWrite), deleteTemplate);

export default router;
