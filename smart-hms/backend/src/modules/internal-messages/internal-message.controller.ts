import type { Request, Response, NextFunction } from 'express';
import { sendMessageSchema } from './internal-message.schema';
import * as messageService from './internal-message.service';

/* POST /api/internal-messages */
export async function send(req: Request, res: Response, next: NextFunction) {
  try {
    const data = sendMessageSchema.parse(req.body);
    const message = await messageService.sendMessage(req.user!.userId, req.user!.role, data);
    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

/* GET /api/internal-messages/conversations */
export async function conversations(req: Request, res: Response, next: NextFunction) {
  try {
    const list = await messageService.getConversations(req.user!.userId);
    res.json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
}

/* GET /api/internal-messages/:sender/:receiver */
export async function between(req: Request, res: Response, next: NextFunction) {
  try {
    const { sender, receiver } = req.params;
    // Users can only view their own conversations
    const userId = req.user!.userId;
    if (userId !== sender && userId !== receiver) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const messages = await messageService.getMessagesBetween(sender, receiver);
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
}

/* PATCH /api/internal-messages/:id/read */
export async function markRead(req: Request, res: Response, next: NextFunction) {
  try {
    const message = await messageService.markAsRead(req.params.id, req.user!.userId);
    res.json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
}

/* PATCH /api/internal-messages/conversations/:partnerId/read */
export async function markConversationRead(req: Request, res: Response, next: NextFunction) {
  try {
    await messageService.markConversationAsRead(req.user!.userId, req.params.partnerId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

/* GET /api/internal-messages/staff */
export async function staff(req: Request, res: Response, next: NextFunction) {
  try {
    const role = req.query.role as string | undefined;
    const users = await messageService.getStaffUsers(role);
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

/* GET /api/internal-messages/unread-count */
export async function unreadCount(req: Request, res: Response, next: NextFunction) {
  try {
    const count = await messageService.getUnreadCount(req.user!.userId);
    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
}
