import { Router } from 'express';
import { listUsers, getUser, updateRole, removeUser, stats } from './user.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();
router.use(authenticate);
router.use(authorize(...PERMISSIONS.users.manage));

router.get('/', listUsers);
router.get('/stats', stats);
router.get('/:id', getUser);
router.put('/:id/role', updateRole);
router.delete('/:id', removeUser);

export default router;
