import { Request, Response, NextFunction } from 'express';
import * as commService from './communication.service';
import { sendMessageSchema, createMessageTemplateSchema, updateMessageTemplateSchema, sendBulkMessageSchema } from './communication.schema';
import { getPaginationParams } from '../../utils/pagination';

export async function send(req: Request, res: Response, next: NextFunction) {
  try {
    const data = sendMessageSchema.parse(req.body);
    const message = await commService.sendMessage(data);
    res.status(201).json({ success: true, data: message });
  } catch (error) { next(error); }
}

export async function sendBulk(req: Request, res: Response, next: NextFunction) {
  try {
    const data = sendBulkMessageSchema.parse(req.body);
    const result = await commService.sendBulkMessages(data);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      patientId: req.query.patientId as string | undefined,
      channel: req.query.channel as string | undefined,
      direction: req.query.direction as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await commService.getMessages(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const message = await commService.getMessageById(req.params.id);
    res.json({ success: true, data: message });
  } catch (error) { next(error); }
}

export async function conversation(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await commService.getPatientConversation(req.params.patientId);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

export async function createTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createMessageTemplateSchema.parse(req.body);
    const template = await commService.createTemplate(data);
    res.status(201).json({ success: true, data: template });
  } catch (error) { next(error); }
}

export async function listTemplates(req: Request, res: Response, next: NextFunction) {
  try {
    const channel = req.query.channel as string | undefined;
    const templates = await commService.getTemplates(channel);
    res.json({ success: true, data: templates });
  } catch (error) { next(error); }
}

export async function updateTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateMessageTemplateSchema.parse(req.body);
    const template = await commService.updateTemplate(req.params.id, data);
    res.json({ success: true, data: template });
  } catch (error) { next(error); }
}

export async function deleteTemplate(req: Request, res: Response, next: NextFunction) {
  try {
    await commService.deleteTemplate(req.params.id);
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) { next(error); }
}

export async function stats(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await commService.getCommunicationStats();
    res.json({ success: true, data });
  } catch (error) { next(error); }
}
