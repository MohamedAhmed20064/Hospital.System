import { Router } from 'express';
import {
  create, list, getById, markRead, markAllRead, updateStatus, sendBulk, unreadCount,
  createTemplate, listTemplates, updateTemplate, deleteTemplate,
  upsertPreference, getPreferences,
} from './notification.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

// Notifications
router.post('/', authorize(...PERMISSIONS.notifications.create), create);
router.get('/', authorize(...PERMISSIONS.notifications.read), list);
router.get('/unread-count', authorize(...PERMISSIONS.notifications.read), unreadCount);
router.post('/mark-all-read', authorize(...PERMISSIONS.notifications.read), markAllRead);
router.post('/bulk', authorize(...PERMISSIONS.notifications.bulk), sendBulk);
router.get('/:id', authorize(...PERMISSIONS.notifications.read), getById);
router.patch('/:id/read', authorize(...PERMISSIONS.notifications.read), markRead);
router.patch('/:id/status', authorize(...PERMISSIONS.notifications.updateStatus), updateStatus);

// Templates
router.post('/templates', authorize(...PERMISSIONS.notifications.templatesWrite), createTemplate);
router.get('/templates', authorize(...PERMISSIONS.notifications.templatesRead), listTemplates);
router.put('/templates/:id', authorize(...PERMISSIONS.notifications.templatesWrite), updateTemplate);
router.delete('/templates/:id', authorize(...PERMISSIONS.notifications.templatesWrite), deleteTemplate);

// Preferences
router.put('/preferences', authorize(...PERMISSIONS.notifications.preferences), upsertPreference);
router.get('/preferences/:userId?', authorize(...PERMISSIONS.notifications.preferences), getPreferences);

export default router;
