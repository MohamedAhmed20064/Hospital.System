import api from './api';
import type { Message, Conversation, SendMessagePayload, StaffUser } from '../types/message';

/**
 * Send an internal message to a staff member.
 */
export async function sendMessage(data: SendMessagePayload): Promise<Message> {
  const res = await api.post('/internal-messages', data);
  return res.data.data;
}

/**
 * Get conversation list for the current user.
 */
export async function getConversations(): Promise<Conversation[]> {
  const res = await api.get('/internal-messages/conversations');
  return res.data.data;
}

/**
 * Get messages between two users.
 */
export async function getMessages(userA: string, userB: string): Promise<Message[]> {
  const res = await api.get(`/internal-messages/${userA}/${userB}`);
  return res.data.data;
}

/**
 * Mark a single message as read.
 */
export async function markAsRead(messageId: string): Promise<void> {
  await api.patch(`/internal-messages/${messageId}/read`);
}

/**
 * Mark all messages in a conversation as read.
 */
export async function markConversationAsRead(partnerId: string): Promise<void> {
  await api.patch(`/internal-messages/conversations/${partnerId}/read`);
}

/**
 * Get staff users, optionally filtered by role.
 */
export async function getStaffUsers(role?: string): Promise<StaffUser[]> {
  const params = role ? { role } : {};
  const res = await api.get('/internal-messages/staff', { params });
  return res.data.data;
}

/**
 * Get unread message count for badge display.
 */
export async function getUnreadCount(): Promise<number> {
  const res = await api.get('/internal-messages/unread-count');
  return res.data.data.count;
}
