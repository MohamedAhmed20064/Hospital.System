import { Router } from 'express';
import {
  logAccess, listAccessLogs, auditHistory,
  createRoom, listRooms, getRoom, updateRoom,
  recordRoomAccess, roomAccessHistory,
} from './security.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

// Access Logs
router.post('/access-logs', authorize(...PERMISSIONS.security.accessLogsCreate), logAccess);
router.get('/access-logs', authorize(...PERMISSIONS.security.accessLogsRead), listAccessLogs);

// Audit History
router.get('/audit', authorize(...PERMISSIONS.security.audit), auditHistory);

// Rooms
router.post('/rooms', authorize(...PERMISSIONS.security.roomsWrite), createRoom);
router.get('/rooms', authorize(...PERMISSIONS.security.roomsRead), listRooms);
router.get('/rooms/:id', authorize(...PERMISSIONS.security.roomsRead), getRoom);
router.put('/rooms/:id', authorize(...PERMISSIONS.security.roomsWrite), updateRoom);

// Room Access
router.post('/room-access', authorize(...PERMISSIONS.security.roomAccessCreate), recordRoomAccess);
router.get('/room-access', authorize(...PERMISSIONS.security.roomAccessRead), roomAccessHistory);

export default router;
