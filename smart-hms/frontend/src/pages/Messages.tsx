/**
 * ProvoHeal-style Internal Messaging page
 * Staff-to-staff messaging system (Reception ↔ Doctor ↔ Admin)
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import PageContainer from '../components/ui/PageContainer';
import ConversationList from '../components/ConversationList';
import ChatWindow from '../components/ChatWindow';
import MessageInput from '../components/MessageInput';
import { useToast } from '../hooks/useToast';
import { getApiErrorMessage } from '../lib/appError';
import { useAuthStore } from '../store/authStore';
import type { Message, Conversation, StaffUser } from '../types/message';
import * as messageService from '../services/messageService';

export default function Messages() {
  const user = useAuthStore((s) => s.user);
  const { showToast } = useToast();

  /* ── State ──────────────────────────────────────────────────────── */
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<StaffUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── Fetch conversations + staff ────────────────────────────────── */
  const fetchConversations = useCallback(async () => {
    try {
      const [convs, users] = await Promise.all([
        messageService.getConversations(),
        messageService.getStaffUsers(),
      ]);
      setConversations(convs);
      // Exclude self from staff list
      setStaffUsers(users.filter((u) => u.id !== user?.id));
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load conversations'), 'error');
    } finally {
      setLoadingConversations(false);
    }
  }, [user?.id, showToast]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  /* ── Fetch messages when a partner is selected ──────────────────── */
  const fetchMessages = useCallback(async () => {
    if (!selectedPartner || !user?.id) return;
    try {
      const msgs = await messageService.getMessages(user.id, selectedPartner.id);
      setMessages(msgs);

      // Mark conversation as read
      const hasUnread = msgs.some((m) => m.receiverId === user.id && !m.read);
      if (hasUnread) {
        await messageService.markConversationAsRead(selectedPartner.id);
        fetchConversations(); // refresh unread counts
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load messages'), 'error');
    }
  }, [selectedPartner, user?.id, showToast, fetchConversations]);

  useEffect(() => {
    if (!selectedPartner) {
      setMessages([]);
      return;
    }
    setLoadingMessages(true);
    fetchMessages().finally(() => setLoadingMessages(false));

    // Poll for new messages every 5 seconds
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(fetchMessages, 5000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [selectedPartner, fetchMessages]);

  /* ── Select partner handler ─────────────────────────────────────── */
  const handleSelectPartner = useCallback((partner: StaffUser) => {
    setSelectedPartner(partner);
  }, []);

  /* ── Send message ───────────────────────────────────────────────── */
  const handleSend = useCallback(
    async (content: string, patientId?: string, appointmentId?: string) => {
      if (!selectedPartner) return;
      setSending(true);
      try {
        await messageService.sendMessage({
          receiverId: selectedPartner.id,
          content,
          patientId,
          appointmentId,
        });
        // Refresh messages and conversation list
        await fetchMessages();
        await fetchConversations();
      } catch (err) {
        showToast(getApiErrorMessage(err, 'Failed to send message'), 'error');
      } finally {
        setSending(false);
      }
    },
    [selectedPartner, fetchMessages, fetchConversations, showToast],
  );

  /* ── Unread total ───────────────────────────────────────────────── */
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <PageContainer className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Messages</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Internal staff communication.
          {totalUnread > 0 && (
            <span className="ml-1 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-900/40 dark:text-red-300">
              {totalUnread} unread
            </span>
          )}
        </p>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5" style={{ minHeight: '540px' }}>
        {/* Conversation List — Left panel */}
        <div className="lg:col-span-2">
          <ConversationList
            conversations={conversations}
            staffUsers={staffUsers}
            selectedPartnerId={selectedPartner?.id ?? null}
            onSelectPartner={handleSelectPartner}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            loading={loadingConversations}
          />
        </div>

        {/* Chat Area — Right panel */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <ChatWindow
            partner={selectedPartner}
            messages={messages}
            currentUserId={user?.id ?? ''}
            loading={loadingMessages}
          />

          {/* Message Input (only shown when a partner is selected) */}
          {selectedPartner && (
            <MessageInput
              onSend={handleSend}
              disabled={!selectedPartner}
              sending={sending}
            />
          )}
        </div>
      </div>
    </PageContainer>
  );
}
