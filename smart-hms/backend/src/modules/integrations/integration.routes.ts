import { Router } from 'express';
import {
  create, list, getById, update, remove, testConnection,
  triggerSync, syncLogs,
  createWebhook, listWebhooks, updateWebhook, deleteWebhook, webhookLogs,
} from './integration.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);
router.use(authorize(...PERMISSIONS.integrations.manage));

// Integrations
router.post('/', create);
router.get('/', list);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:id/test', testConnection);

// Sync
router.post('/sync', triggerSync);
router.get('/sync/logs', syncLogs);

// Webhooks
router.post('/webhooks', createWebhook);
router.get('/webhooks', listWebhooks);
router.put('/webhooks/:id', updateWebhook);
router.delete('/webhooks/:id', deleteWebhook);
router.get('/webhooks/logs', webhookLogs);

export default router;
