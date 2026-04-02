import { useEffect, useRef } from 'react';
import type { Message, StaffUser } from '../types/message';

/* ── Helpers ─────────────────────────────────────────────────────── */
function displayName(email: string): string {
  const name = email.split('@')[0].replace(/[._-]/g, ' ');
  return name
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const isToday =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  if (isToday) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function avatarColor(role: string) {
  if (role === 'DOCTOR') return 'from-blue-500 to-blue-700';
  if (role === 'ADMIN') return 'from-purple-500 to-purple-700';
  return 'from-amber-400 to-amber-600';
}

/* ── Props ───────────────────────────────────────────────────────── */
interface Props {
  partner: StaffUser | null;
  messages: Message[];
  currentUserId: string;
  loading: boolean;
}

export default function ChatWindow({ partner, messages, currentUserId, loading }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* ── No partner selected ───────────────────────────────────────── */
  if (!partner) {
    return (
      <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700/50">
          <svg
            className="h-10 w-10 text-slate-300 dark:text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Select a conversation</p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          Choose a staff member from the left panel to start messaging
        </p>
      </div>
    );
  }

  /* ── Chat header ───────────────────────────────────────────────── */
  const roleLabel = partner.role === 'DOCTOR' ? 'Doctor' : partner.role === 'RECEPTIONIST' ? 'Reception' : 'Admin';

  return (
    <div className="flex h-full min-h-[500px] flex-col rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-700">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white ${avatarColor(partner.role)}`}
        >
          {displayName(partner.email).charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{displayName(partner.email)}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabel}</p>
        </div>
        {/* Online indicator */}
        <div className="ml-auto flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[10px] text-slate-400">Online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`h-12 w-48 animate-pulse rounded-2xl ${i % 2 === 0 ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-slate-100 dark:bg-slate-700'}`}
                />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <svg
              className="mb-2 h-12 w-12 text-slate-200 dark:text-slate-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
            <p className="text-sm text-slate-400 dark:text-slate-500">No messages yet</p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-600">
              Send the first message to start the conversation
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isOwn = msg.senderId === currentUserId;
              return (
                <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'}`}>
                    {/* Sender label (only for incoming) */}
                    {!isOwn && (
                      <p className="mb-1 ml-1 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        {displayName(msg.sender.email)}
                      </p>
                    )}

                    {/* Bubble */}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isOwn
                          ? 'rounded-br-md bg-blue-600 text-white'
                          : 'rounded-bl-md bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {msg.content}

                      {/* Context badge */}
                      {(msg.patientId || msg.appointmentId) && (
                        <div
                          className={`mt-1.5 flex items-center gap-1 text-[10px] ${isOwn ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'}`}
                        >
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101"
                            />
                          </svg>
                          {msg.patientId && <span>Patient linked</span>}
                          {msg.appointmentId && <span>Appointment linked</span>}
                        </div>
                      )}
                    </div>

                    {/* Timestamp + read status */}
                    <div
                      className={`mt-1 flex items-center gap-1 px-1 ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {formatTime(msg.createdAt)}
                      </span>
                      {isOwn && (
                        <svg
                          className={`h-3 w-3 ${msg.read ? 'text-blue-500' : 'text-slate-300 dark:text-slate-600'}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}
