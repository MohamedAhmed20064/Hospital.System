import { Request, Response, NextFunction } from 'express';
import * as userService from './user.service';
import { getPaginationParams } from '../../utils/pagination';

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      search: req.query.search as string | undefined,
      role: req.query.role as string | undefined,
    };
    const result = await userService.getUsers(params, filters);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getUserById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateRole(req: Request, res: Response, next: NextFunction) {
  try {
    const { role } = req.body;
    if (!['ADMIN', 'DOCTOR', 'RECEPTIONIST'].includes(role)) {
      res.status(400).json({ success: false, message: 'Invalid role' });
      return;
    }
    const updated = await userService.updateUserRole(req.params.id, role);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function removeUser(req: Request, res: Response, next: NextFunction) {
  try {
    // Prevent self-deletion
    if (req.user?.userId === req.params.id) {
      res.status(400).json({ success: false, message: 'Cannot delete your own account' });
      return;
    }
    await userService.deleteUser(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
}

export async function stats(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await userService.getUserStats();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
