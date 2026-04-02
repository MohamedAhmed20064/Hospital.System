import { Request, Response, NextFunction } from 'express';
import * as securityService from './security.service';
import { logAccessSchema, createRoomSchema, updateRoomSchema, recordRoomAccessSchema } from './security.schema';
import { getPaginationParams } from '../../utils/pagination';

// ── Access Logs ──

export async function logAccess(req: Request, res: Response, next: NextFunction) {
  try {
    const data = logAccessSchema.parse(req.body);
    const log = await securityService.logAccess(req.user!.userId, data);
    res.status(201).json({ success: true, data: log });
  } catch (error) { next(error); }
}

export async function listAccessLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      userId: req.query.userId as string | undefined,
      action: req.query.action as string | undefined,
      resource: req.query.resource as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    };
    const result = await securityService.getAccessLogs(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

// ── Audit History ──

export async function auditHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      actorUserId: req.query.actorUserId as string | undefined,
      entity: req.query.entity as string | undefined,
      action: req.query.action as string | undefined,
    };
    const result = await securityService.getAuditHistory(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

// ── Rooms ──

export async function createRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createRoomSchema.parse(req.body);
    const room = await securityService.createRoom(data);
    res.status(201).json({ success: true, data: room });
  } catch (error) { next(error); }
}

export async function listRooms(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = {
      type: req.query.type as string | undefined,
      restricted: req.query.restricted === 'true' ? true : req.query.restricted === 'false' ? false : undefined,
    };
    const rooms = await securityService.getRooms(filters);
    res.json({ success: true, data: rooms });
  } catch (error) { next(error); }
}

export async function getRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const room = await securityService.getRoomById(req.params.id);
    res.json({ success: true, data: room });
  } catch (error) { next(error); }
}

export async function updateRoom(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateRoomSchema.parse(req.body);
    const room = await securityService.updateRoom(req.params.id, data);
    res.json({ success: true, data: room });
  } catch (error) { next(error); }
}

// ── Room Access ──

export async function recordRoomAccess(req: Request, res: Response, next: NextFunction) {
  try {
    const data = recordRoomAccessSchema.parse(req.body);
    const access = await securityService.recordRoomAccess(data);
    res.status(201).json({ success: true, data: access });
  } catch (error) { next(error); }
}

export async function roomAccessHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      roomId: req.query.roomId as string | undefined,
      employeeId: req.query.employeeId as string | undefined,
      from: req.query.from as string | undefined,
      to: req.query.to as string | undefined,
    };
    const result = await securityService.getRoomAccessHistory(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}
