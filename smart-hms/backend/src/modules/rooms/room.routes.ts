/**
 * Room Management Module — Routes
 * ==================================
 * Part of the Hospital Room Management System (Module 11).
 * Defines API endpoints for room management operations.
 */

import { Router } from 'express';
import {
  create,
  list,
  listAll,
  getById,
  update,
  updateStatus,
  remove,
  assignPatient,
  dischargePatient,
  listAssignments,
  getStatistics,
  getAnalytics,
} from './room.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

// ── Room Statistics & Analytics ──
router.get('/statistics', authorize(...PERMISSIONS.rooms.read), getStatistics);
router.get('/analytics', authorize(...PERMISSIONS.rooms.read), getAnalytics);

// ── Room CRUD ──
router.get('/all', authorize(...PERMISSIONS.rooms.read), listAll);
router.post('/', authorize(...PERMISSIONS.rooms.write), create);
router.get('/', authorize(...PERMISSIONS.rooms.read), list);
router.get('/:id', authorize(...PERMISSIONS.rooms.read), getById);
router.put('/:id', authorize(...PERMISSIONS.rooms.write), update);
router.patch('/:id/status', authorize(...PERMISSIONS.rooms.write), updateStatus);
router.delete('/:id', authorize(...PERMISSIONS.rooms.write), remove);

// ── Patient Assignments ──
router.get('/assignments/list', authorize(...PERMISSIONS.rooms.read), listAssignments);
router.post('/assignments', authorize(...PERMISSIONS.rooms.assign), assignPatient);
router.patch('/assignments/:id/discharge', authorize(...PERMISSIONS.rooms.assign), dischargePatient);

export default router;
