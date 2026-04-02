import { Request, Response, NextFunction } from 'express';
import * as integrationService from './integration.service';
import { createIntegrationSchema, updateIntegrationSchema, createWebhookSchema, updateWebhookSchema, triggerSyncSchema } from './integration.schema';
import { getPaginationParams } from '../../utils/pagination';

// ── Integrations ──

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createIntegrationSchema.parse(req.body);
    const integration = await integrationService.createIntegration(data);
    res.status(201).json({ success: true, data: integration });
  } catch (error) { next(error); }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const integrations = await integrationService.getIntegrations();
    res.json({ success: true, data: integrations });
  } catch (error) { next(error); }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const integration = await integrationService.getIntegrationById(req.params.id);
    res.json({ success: true, data: integration });
  } catch (error) { next(error); }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateIntegrationSchema.parse(req.body);
    const integration = await integrationService.updateIntegration(req.params.id, data);
    res.json({ success: true, data: integration });
  } catch (error) { next(error); }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await integrationService.deleteIntegration(req.params.id);
    res.json({ success: true, message: 'Integration deleted' });
  } catch (error) { next(error); }
}

export async function testConnection(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await integrationService.testConnection(req.params.id);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
}

// ── Sync ──

export async function triggerSync(req: Request, res: Response, next: NextFunction) {
  try {
    const data = triggerSyncSchema.parse(req.body);
    const syncLog = await integrationService.triggerSync(data);
    res.json({ success: true, data: syncLog });
  } catch (error) { next(error); }
}

export async function syncLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      integrationId: req.query.integrationId as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await integrationService.getSyncLogs(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}

// ── Webhooks ──

export async function createWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createWebhookSchema.parse(req.body);
    const webhook = await integrationService.createWebhook(data);
    res.status(201).json({ success: true, data: webhook });
  } catch (error) { next(error); }
}

export async function listWebhooks(req: Request, res: Response, next: NextFunction) {
  try {
    const webhooks = await integrationService.getWebhooks();
    res.json({ success: true, data: webhooks });
  } catch (error) { next(error); }
}

export async function updateWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateWebhookSchema.parse(req.body);
    const webhook = await integrationService.updateWebhook(req.params.id, data);
    res.json({ success: true, data: webhook });
  } catch (error) { next(error); }
}

export async function deleteWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    await integrationService.deleteWebhook(req.params.id);
    res.json({ success: true, message: 'Webhook deleted' });
  } catch (error) { next(error); }
}

export async function webhookLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const params = getPaginationParams(req);
    const filters = {
      subscriptionId: req.query.subscriptionId as string | undefined,
      event: req.query.event as string | undefined,
      status: req.query.status as string | undefined,
    };
    const result = await integrationService.getWebhookLogs(params, filters);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
}
