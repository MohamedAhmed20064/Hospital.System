import prisma from '../../config/prisma';
import { CreateNotificationInput, CreateTemplateInput, UpdateTemplateInput, CreatePreferenceInput, SendBulkInput } from './notification.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';
import { logger } from '../../utils/logger';

// ── Notifications ──

export async function createNotification(data: CreateNotificationInput) {
  return prisma.notification.create({ data });
}

export async function getNotifications(
  params: PaginationParams,
  filters: { patientId?: string; userId?: string; type?: string; status?: string; channel?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.userId) where.userId = filters.userId;
  if (filters.type) where.type = filters.type;
  if (filters.status) where.status = filters.status;
  if (filters.channel) where.channel = filters.channel;

  const [data, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { patient: { select: { id: true, name: true } } },
    }),
    prisma.notification.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getNotificationById(id: string) {
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) throw createError(404, 'Notification not found');
  return notification;
}

export async function markAsRead(id: string) {
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) throw createError(404, 'Notification not found');
  return prisma.notification.update({
    where: { id },
    data: { status: 'READ', readAt: new Date() },
  });
}

export async function markAllAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, status: { not: 'READ' } },
    data: { status: 'READ', readAt: new Date() },
  });
}

export async function updateStatus(id: string, status: string) {
  const notification = await prisma.notification.findUnique({ where: { id } });
  if (!notification) throw createError(404, 'Notification not found');
  return prisma.notification.update({
    where: { id },
    data: { status, ...(status === 'SENT' ? { sentAt: new Date() } : {}), ...(status === 'READ' ? { readAt: new Date() } : {}) },
  });
}

export async function sendBulk(data: SendBulkInput) {
  const notifications = [];

  if (data.patientIds && data.patientIds.length > 0) {
    for (const patientId of data.patientIds) {
      notifications.push({
        patientId,
        type: data.type,
        channel: data.channel,
        title: data.title,
        body: data.body,
        status: 'PENDING' as const,
      });
    }
  }

  if (data.userIds && data.userIds.length > 0) {
    for (const userId of data.userIds) {
      notifications.push({
        userId,
        type: data.type,
        channel: data.channel,
        title: data.title,
        body: data.body,
        status: 'PENDING' as const,
      });
    }
  }

  if (notifications.length === 0) throw createError(400, 'No recipients specified');

  const result = await prisma.notification.createMany({ data: notifications });
  logger.info(`Bulk notification sent: ${result.count} notifications created`);
  return { count: result.count };
}

export async function getUnreadCount(userId: string) {
  return prisma.notification.count({
    where: { userId, status: { not: 'READ' } },
  });
}

// ── Templates ──

export async function createTemplate(data: CreateTemplateInput) {
  return prisma.notificationTemplate.create({ data });
}

export async function getTemplates() {
  return prisma.notificationTemplate.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function updateTemplate(id: string, data: UpdateTemplateInput) {
  const template = await prisma.notificationTemplate.findUnique({ where: { id } });
  if (!template) throw createError(404, 'Template not found');
  return prisma.notificationTemplate.update({ where: { id }, data });
}

export async function deleteTemplate(id: string) {
  const template = await prisma.notificationTemplate.findUnique({ where: { id } });
  if (!template) throw createError(404, 'Template not found');
  return prisma.notificationTemplate.delete({ where: { id } });
}

// ── Preferences ──

export async function upsertPreference(data: CreatePreferenceInput) {
  return prisma.notificationPreference.upsert({
    where: { userId_channel: { userId: data.userId, channel: data.channel } },
    create: data,
    update: { enabled: data.enabled },
  });
}

export async function getPreferences(userId: string) {
  return prisma.notificationPreference.findMany({ where: { userId } });
}
