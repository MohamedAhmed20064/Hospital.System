import prisma from '../../config/prisma';
import { SendMessageInput, CreateMessageTemplateInput, UpdateMessageTemplateInput, SendBulkMessageInput } from './communication.schema';
import { createError } from '../../middleware/errorHandler';
import { PaginationParams, createPaginatedResult } from '../../utils/pagination';
import { logger } from '../../utils/logger';

// ── Messages ──

export async function sendMessage(data: SendMessageInput) {
  const patient = await prisma.patient.findUnique({ where: { id: data.patientId } });
  if (!patient) throw createError(404, 'Patient not found');

  const message = await prisma.message.create({
    data: {
      patientId: data.patientId,
      channel: data.channel,
      direction: 'OUTBOUND',
      subject: data.subject,
      body: data.body,
      status: 'QUEUED',
      metadata: data.metadata,
    },
  });

  // In production, dispatch to email/SMS provider here
  // For now, mark as sent immediately
  const sent = await prisma.message.update({
    where: { id: message.id },
    data: { status: 'SENT', sentAt: new Date() },
  });

  logger.info(`Message sent to patient ${data.patientId} via ${data.channel}`);
  return sent;
}

export async function sendBulkMessages(data: SendBulkMessageInput) {
  const messages = data.patientIds.map((patientId) => ({
    patientId,
    channel: data.channel,
    direction: 'OUTBOUND' as const,
    subject: data.subject,
    body: data.body,
    status: 'QUEUED' as const,
  }));

  const result = await prisma.message.createMany({ data: messages });
  logger.info(`Bulk message sent to ${result.count} patients via ${data.channel}`);
  return { count: result.count };
}

export async function getMessages(
  params: PaginationParams,
  filters: { patientId?: string; channel?: string; direction?: string; status?: string }
) {
  const where: Record<string, unknown> = {};
  if (filters.patientId) where.patientId = filters.patientId;
  if (filters.channel) where.channel = filters.channel;
  if (filters.direction) where.direction = filters.direction;
  if (filters.status) where.status = filters.status;

  const [data, total] = await Promise.all([
    prisma.message.findMany({
      where,
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { patient: { select: { id: true, name: true, phone: true } } },
    }),
    prisma.message.count({ where }),
  ]);

  return createPaginatedResult(data, total, params);
}

export async function getMessageById(id: string) {
  const msg = await prisma.message.findUnique({
    where: { id },
    include: { patient: { select: { id: true, name: true, phone: true } } },
  });
  if (!msg) throw createError(404, 'Message not found');
  return msg;
}

export async function getPatientConversation(patientId: string) {
  return prisma.message.findMany({
    where: { patientId },
    orderBy: { createdAt: 'asc' },
    take: 200,
  });
}

// ── Templates ──

export async function createTemplate(data: CreateMessageTemplateInput) {
  return prisma.messageTemplate.create({ data });
}

export async function getTemplates(channel?: string) {
  const where = channel ? { channel, active: true } : { active: true };
  return prisma.messageTemplate.findMany({ where, orderBy: { name: 'asc' } });
}

export async function updateTemplate(id: string, data: UpdateMessageTemplateInput) {
  const template = await prisma.messageTemplate.findUnique({ where: { id } });
  if (!template) throw createError(404, 'Template not found');
  return prisma.messageTemplate.update({ where: { id }, data });
}

export async function deleteTemplate(id: string) {
  const template = await prisma.messageTemplate.findUnique({ where: { id } });
  if (!template) throw createError(404, 'Template not found');
  return prisma.messageTemplate.delete({ where: { id } });
}

// ── Communication Stats ──

export async function getCommunicationStats() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalMessages, sentThisMonth, byChannel, byStatus] = await Promise.all([
    prisma.message.count(),
    prisma.message.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.message.groupBy({ by: ['channel'], _count: true }),
    prisma.message.groupBy({ by: ['status'], _count: true }),
  ]);

  return {
    totalMessages,
    sentThisMonth,
    byChannel: byChannel.map(c => ({ channel: c.channel, count: c._count })),
    byStatus: byStatus.map(s => ({ status: s.status, count: s._count })),
  };
}
