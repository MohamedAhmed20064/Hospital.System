import { Router } from 'express';
import { send, conversations, between, markRead, markConversationRead, staff, unreadCount } from './internal-message.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Staff list (for doctor/user selection)
router.get('/staff', authorize(...PERMISSIONS.internalMessages.access), staff);

// Unread count badge
router.get('/unread-count', authorize(...PERMISSIONS.internalMessages.access), unreadCount);

// Conversations list
router.get('/conversations', authorize(...PERMISSIONS.internalMessages.access), conversations);

// Send a message
router.post('/', authorize(...PERMISSIONS.internalMessages.send), send);

// Mark entire conversation as read
router.patch('/conversations/:partnerId/read', authorize(...PERMISSIONS.internalMessages.access), markConversationRead);

// Get messages between two users
router.get('/:sender/:receiver', authorize(...PERMISSIONS.internalMessages.access), between);

// Mark single message as read
router.patch('/:id/read', authorize(...PERMISSIONS.internalMessages.access), markRead);

export default router;
