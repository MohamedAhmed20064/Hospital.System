import { Request, Response, NextFunction } from 'express';
import * as notificationService from './notification.service';
import { createNotificationSchema, updateNotificationStatusSchema, createTemplateSchema, updateTemplateSchema, createPreferenceSchema, sendBulkSchema } from './notification.schema';
import { getPaginationParams } from '../../utils/pagination';

// ── Notifications ──

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createNotificationSchema.parse(req.body);
    const notification = await notificationService.createNotification(data);
    res.status(201).json({ success: true, data: notification });
  } catch (error) { next(error); }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      patientId: req.query.patientId as string | undefined,
      userId: req.query.userId as string | undefined,
      type: req.query.type as string | undefined,
      status: req.query.status as string | undefined,
      channel: req.query.channel as string | undefined,
    };
    const result = await notificationService.getNotifications(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const notification = await notificationService.getNotificationById(req.params.id);
    res.json({ success: true, data: notification });
  } catch (error) { next(error); }
}

export async function markRead(req: Request, res: Response, next: NextFunction) {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    res.json({ success: true, data: notification });
  } catch (error) { next(error); }
}

export async function markAllRead(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const result = await notificationService.markAllAsRead(userId);
    res.json({ success: true, data: { updated: result.count } });
  } catch (error) { next(error); }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { status } = updateNotificationStatusSchema.parse(req.body);
    const notification = await notificationService.updateStatus(req.params.id, status);
    res.json({ success: true, data: notification });
  } catch (error) { next(error); }
}

export async function sendBulk(req: Request, res: Response, next: NextFunction) {
  try {
    const data = sendBulkSchema.parse(req.body);
    const result = await notificationService.sendBulk(data);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function unreadCount(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const count = await notificationService.getUnreadCount(userId);
    res.json({ success: true, data: { count } });
  } catch (error) { next(error); }
}

// ── Templates ──

export async function createTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createTemplateSchema.parse(req.body);
    const template = await notificationService.createTemplate(data);
    res.status(201).json({ success: true, data: template });
  } catch (error) { next(error); }
}

export async function listTemplates(req: Request, res: Response, next: NextFunction) {
  try {
    const templates = await notificationService.getTemplates();
    res.json({ success: true, data: templates });
  } catch (error) { next(error); }
}

export async function updateTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateTemplateSchema.parse(req.body);
    const template = await notificationService.updateTemplate(req.params.id, data);
    res.json({ success: true, data: template });
  } catch (error) { next(error); }
}

export async function deleteTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    await notificationService.deleteTemplate(req.params.id);
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) { next(error); }
}

// ── Preferences ──

export async function upsertPreference(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createPreferenceSchema.parse(req.body);
    const preference = await notificationService.upsertPreference(data);
    res.json({ success: true, data: preference });
  } catch (error) { next(error); }
}

export async function getPreferences(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.params.userId || req.user!.userId;
    const preferences = await notificationService.getPreferences(userId);
    res.json({ success: true, data: preferences });
  } catch (error) { next(error); }
}
