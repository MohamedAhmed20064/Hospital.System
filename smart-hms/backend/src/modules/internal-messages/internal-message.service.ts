import prisma from '../../config/prisma';
import { createError } from '../../middleware/errorHandler';
import type { SendMessageInput } from './internal-message.schema';

/* ------------------------------------------------------------------ */
/*  Send a message                                                     */
/* ------------------------------------------------------------------ */
export async function sendMessage(
  senderId: string,
  senderRole: string,
  data: SendMessageInput,
) {
  // Validate receiver exists
  const receiver = await prisma.user.findUnique({ where: { id: data.receiverId } });
  if (!receiver) throw createError(404, 'Receiver not found');

  const message = await prisma.internalMessage.create({
    data: {
      senderId,
      senderRole,
      receiverId: data.receiverId,
      receiverRole: receiver.role,
      content: data.content,
      patientId: data.patientId ?? null,
      appointmentId: data.appointmentId ?? null,
    },
    include: {
      sender: { select: { id: true, email: true, role: true } },
      receiver: { select: { id: true, email: true, role: true } },
    },
  });

  return message;
}

/* ------------------------------------------------------------------ */
/*  Get conversation list for a user (grouped by partner)              */
/* ------------------------------------------------------------------ */
export async function getConversations(userId: string) {
  // Fetch all messages where user is sender or receiver
  const messages = await prisma.internalMessage.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    include: {
      sender: { select: { id: true, email: true, role: true } },
      receiver: { select: { id: true, email: true, role: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Group by conversation partner
  const conversationMap = new Map<
    string,
    {
      partnerId: string;
      partnerEmail: string;
      partnerRole: string;
      lastMessage: string;
      lastMessageAt: string;
      unreadCount: number;
    }
  >();

  for (const msg of messages) {
    const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
    const partner = msg.senderId === userId ? msg.receiver : msg.sender;

    if (!conversationMap.has(partnerId)) {
      // Count unread from this partner
      const unreadCount = messages.filter(
        (m) => m.senderId === partnerId && m.receiverId === userId && !m.read,
      ).length;

      conversationMap.set(partnerId, {
        partnerId: partner.id,
        partnerEmail: partner.email,
        partnerRole: partner.role,
        lastMessage: msg.content,
        lastMessageAt: msg.createdAt.toISOString(),
        unreadCount,
      });
    }
  }

  return Array.from(conversationMap.values());
}

/* ------------------------------------------------------------------ */
/*  Get messages between two users                                     */
/* ------------------------------------------------------------------ */
export async function getMessagesBetween(userA: string, userB: string) {
  const messages = await prisma.internalMessage.findMany({
    where: {
      OR: [
        { senderId: userA, receiverId: userB },
        { senderId: userB, receiverId: userA },
      ],
    },
    include: {
      sender: { select: { id: true, email: true, role: true } },
      receiver: { select: { id: true, email: true, role: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  return messages;
}

/* ------------------------------------------------------------------ */
/*  Mark a message as read                                             */
/* ------------------------------------------------------------------ */
export async function markAsRead(messageId: string, userId: string) {
  const message = await prisma.internalMessage.findUnique({ where: { id: messageId } });
  if (!message) throw createError(404, 'Message not found');
  if (message.receiverId !== userId) throw createError(403, 'You can only mark your own messages as read');

  return prisma.internalMessage.update({
    where: { id: messageId },
    data: { read: true, readAt: new Date() },
  });
}

/* ------------------------------------------------------------------ */
/*  Mark all messages from a sender as read (bulk)                     */
/* ------------------------------------------------------------------ */
export async function markConversationAsRead(userId: string, partnerId: string) {
  await prisma.internalMessage.updateMany({
    where: { senderId: partnerId, receiverId: userId, read: false },
    data: { read: true, readAt: new Date() },
  });
}

/* ------------------------------------------------------------------ */
/*  Get staff users (doctors list for reception, etc.)                 */
/* ------------------------------------------------------------------ */
export async function getStaffUsers(role?: string) {
  const where = role ? { role } : { role: { not: 'PATIENT' } };
  const users = await prisma.user.findMany({
    where,
    select: { id: true, email: true, role: true },
    orderBy: { email: 'asc' },
  });
  return users;
}

/* ------------------------------------------------------------------ */
/*  Get unread count for a user                                        */
/* ------------------------------------------------------------------ */
export async function getUnreadCount(userId: string) {
  const count = await prisma.internalMessage.count({
    where: { receiverId: userId, read: false },
  });
  return count;
}
