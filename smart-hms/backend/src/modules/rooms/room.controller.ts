/**
 * Room Management Module — Controller
 * ======================================
 * Part of the Hospital Room Management System (Module 11).
 * Handles HTTP request/response cycle for room operations.
 */

import { Request, Response, NextFunction } from 'express';
import {
  createRoomSchema,
  updateRoomSchema,
  updateRoomStatusSchema,
  assignPatientSchema,
  dischargePatientSchema,
} from './room.schema';
import * as roomService from './room.service';
import { getPaginationParams } from '../../utils/pagination';

// ── Room CRUD ──

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createRoomSchema.parse(req.body);
    const room = await roomService.createRoom(data);
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;
    const roomType = req.query.roomType as string | undefined;
    const floor = req.query.floor ? parseInt(req.query.floor as string) : undefined;
    const result = await roomService.getRooms(params, { search, status, roomType, floor });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

export async function listAll(req: Request, res: Response, next: NextFunction) {
  try {
    const rooms = await roomService.getAllRooms();
    res.json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const room = await roomService.getRoomById(req.params.id);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateRoomSchema.parse(req.body);
    const room = await roomService.updateRoom(req.params.id, data);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = updateRoomStatusSchema.parse(req.body);
    const room = await roomService.updateRoomStatus(req.params.id, status);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await roomService.deleteRoom(req.params.id);
    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ── Patient Assignment ──

export async function assignPatient(req: Request, res: Response, next: NextFunction) {
  try {
    const data = assignPatientSchema.parse(req.body);
    const assignment = await roomService.assignPatient(data);
    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
}

export async function dischargePatient(req: Request, res: Response, next: NextFunction) {
  try {
    const data = dischargePatientSchema.parse(req.body);
    const assignment = await roomService.dischargePatient(req.params.id, data);
    res.json({ success: true, data: assignment });
  } catch (error) {
    next(error);
  }
}

export async function listAssignments(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const status = req.query.status as string | undefined;
    const roomId = req.query.roomId as string | undefined;
    const patientId = req.query.patientId as string | undefined;
    const result = await roomService.getAssignments(params, { status, roomId, patientId });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

// ── Statistics & Analytics ──

export async function getStatistics(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await roomService.getRoomStatistics();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function getAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const analytics = await roomService.getRoomAnalytics();
    res.json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
}
