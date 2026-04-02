import prisma from '../../config/prisma';
import { CreateIntegrationInput, UpdateIntegrationInput, CreateWebhookInput, UpdateWebhookInput, TriggerSyncInput } from './integration.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';
import { logger } from '../../utils/logger';
import axios from 'axios';

// ── Integration Configs ──

export async function createIntegration(data: CreateIntegrationInput) {
  const existing = await prisma.integrationConfig.findUnique({ where: { name: data.name } });
  if (existing) throw createError(409, 'Integration with this name already exists');
  return prisma.integrationConfig.create({ data });
}

export async function getIntegrations() {
  return prisma.integrationConfig.findMany({ orderBy: { name: 'asc' } });
}

export async function getIntegrationById(id: string) {
  const integration = await prisma.integrationConfig.findUnique({
    where: { id },
    include: { syncLogs: { orderBy: { createdAt: 'desc' }, take: 10 } },
  });
  if (!integration) throw createError(404, 'Integration not found');
  return integration;
}

export async function updateIntegration(id: string, data: UpdateIntegrationInput) {
  const integration = await prisma.integrationConfig.findUnique({ where: { id } });
  if (!integration) throw createError(404, 'Integration not found');
  return prisma.integrationConfig.update({ where: { id }, data });
}

export async function deleteIntegration(id: string) {
  const integration = await prisma.integrationConfig.findUnique({ where: { id } });
  if (!integration) throw createError(404, 'Integration not found');
  return prisma.integrationConfig.delete({ where: { id } });
}

export async function testConnection(id: string) {
  const integration = await prisma.integrationConfig.findUnique({ where: { id } });
  if (!integration) throw createError(404, 'Integration not found');

  try {
    const response = await axios.get(integration.endpoint, {
      timeout: 10000,
      headers: integration.apiKey ? { Authorization: `Bearer ${integration.apiKey}` } : {},
    });
    await prisma.integrationConfig.update({ where: { id }, data: { status: 'ACTIVE', lastSyncAt: new Date() } });
    return { success: true, statusCode: response.status, message: 'Connection successful' };
  } catch (err: unknown) {
    await prisma.integrationConfig.update({ where: { id }, data: { status: 'ERROR' } });
    const message = err instanceof Error ? err.message : 'Connection failed';
    return { success: false, message };
  }
}

// ── Sync ──

export async function triggerSync(data: TriggerSyncInput) {
  const integration = await prisma.integrationConfig.findUnique({ where: { id: data.integrationId } });
  if (!integration) throw createError(404, 'Integration not found');

  const syncLog = await prisma.integrationSyncLog.create({
    data: {
      integrationId: data.integrationId,
      direction: data.direction,
      entity: data.entity,
      status: 'IN_PROGRESS',
    },
  });

  // In production, actual sync logic would go here
  // For now, simulate success
  const completed = await prisma.integrationSyncLog.update({
    where: { id: syncLog.id },
    data: {
      status: 'SUCCESS',
      recordsProcessed: 0,
      completedAt: new Date(),
    },
  });

  await prisma.integrationConfig.update({
    where: { id: data.integrationId },
    data: { lastSyncAt: new Date() },
  });

  logger.info(`Sync triggered for integration ${integration.name}: ${data.entity} ${data.direction}`);
  return completed;
}

export async function getSyncLogs(
  params: PaginationParams,
  filters: { integrationId?: string; status?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.integrationId) where.integrationId = filters.integrationId;
  if (filters.status) where.status = filters.status;

  const [data, total] = await Promise.all([
    prisma.integrationSyncLog.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { integration: { select: { id: true, name: true, type: true } } },
    }),
    prisma.integrationSyncLog.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

// ── Webhooks ──

export async function createWebhook(data: CreateWebhookInput) {
  return prisma.webhookSubscription.create({ data });
}

export async function getWebhooks() {
  return prisma.webhookSubscription.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function updateWebhook(id: string, data: UpdateWebhookInput) {
  const wh = await prisma.webhookSubscription.findUnique({ where: { id } });
  if (!wh) throw createError(404, 'Webhook not found');
  return prisma.webhookSubscription.update({ where: { id }, data });
}

export async function deleteWebhook(id: string) {
  const wh = await prisma.webhookSubscription.findUnique({ where: { id } });
  if (!wh) throw createError(404, 'Webhook not found');
  return prisma.webhookSubscription.delete({ where: { id } });
}

export async function dispatchWebhook(event: string, payload: Record<string, unknown>) {
  const subscriptions = await prisma.webhookSubscription.findMany({
    where: { active: true },
  });

  const matching = subscriptions.filter(s => s.events.split(',').map(e => e.trim()).includes(event));

  for (const sub of matching) {
    const log = await prisma.webhookLog.create({
      data: {
        subscriptionId: sub.id,
        event,
        payload: JSON.stringify(payload),
        status: 'PENDING',
      },
    });

    try {
      const response = await axios.post(sub.url, {
        event,
        payload,
        timestamp: new Date().toISOString(),
      }, {
        timeout: 10000,
        headers: sub.secret ? { 'X-Webhook-Secret': sub.secret } : {},
      });

      await prisma.webhookLog.update({
        where: { id: log.id },
        data: { status: 'SUCCESS', responseCode: response.status, attempts: 1, lastAttemptAt: new Date() },
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Delivery failed';
      await prisma.webhookLog.update({
        where: { id: log.id },
        data: { status: 'FAILED', responseBody: message, attempts: 1, lastAttemptAt: new Date() },
      });
    }
  }

  return { dispatched: matching.length };
}

export async function getWebhookLogs(
  params: PaginationParams,
  filters: { subscriptionId?: string; event?: string; status?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.subscriptionId) where.subscriptionId = filters.subscriptionId;
  if (filters.event) where.event = filters.event;
  if (filters.status) where.status = filters.status;

  const [data, total] = await Promise.all([
    prisma.webhookLog.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.webhookLog.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}
