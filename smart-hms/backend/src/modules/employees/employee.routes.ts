import { Router } from 'express';
import {
  create, list, getById, update, remove,
  recordAttendance, getAttendance, attendanceSummary,
  createShift, getShifts, deleteShift,
} from './employee.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);

// Employees
router.post('/', authorize(...PERMISSIONS.employees.write), create);
router.get('/', authorize(...PERMISSIONS.employees.read), list);
router.get('/:id', authorize(...PERMISSIONS.employees.read), getById);
router.put('/:id', authorize(...PERMISSIONS.employees.write), update);
router.delete('/:id', authorize(...PERMISSIONS.employees.write), remove);

// Attendance
router.post('/attendance', authorize(...PERMISSIONS.employees.attendanceRecord), recordAttendance);
router.get('/attendance/:employeeId', authorize(...PERMISSIONS.employees.attendanceRead), getAttendance);
router.get('/attendance/:employeeId/summary', authorize(...PERMISSIONS.employees.attendanceRead), attendanceSummary);

// Shifts
router.post('/shifts', authorize(...PERMISSIONS.employees.shiftsWrite), createShift);
router.get('/shifts/:employeeId', authorize(...PERMISSIONS.employees.shiftsRead), getShifts);
router.delete('/shifts/:id', authorize(...PERMISSIONS.employees.shiftsWrite), deleteShift);

export default router;
