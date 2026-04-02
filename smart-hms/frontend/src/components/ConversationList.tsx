import type { Conversation, StaffUser } from '../types/message';

/* ── Helpers ─────────────────────────────────────────────────────── */
function displayName(email: string): string {
  const name = email.split('@')[0].replace(/[._-]/g, ' ');
  return name
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function roleBadge(role: string) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    DOCTOR: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-700 dark:text-blue-300', label: 'Doctor' },
    RECEPTIONIST: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300', label: 'Reception' },
    ADMIN: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-700 dark:text-purple-300', label: 'Admin' },
  };
  const r = map[role] ?? { bg: 'bg-slate-100', text: 'text-slate-600', label: role };
  return (
    <span className={`ml-1.5 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-medium ${r.bg} ${r.text}`}>
      {r.label}
    </span>
  );
}

function avatarColor(role: string) {
  if (role === 'DOCTOR') return 'from-blue-500 to-blue-700';
  if (role === 'ADMIN') return 'from-purple-500 to-purple-700';
  return 'from-amber-400 to-amber-600';
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

/* ── Props ───────────────────────────────────────────────────────── */
interface Props {
  conversations: Conversation[];
  staffUsers: StaffUser[];
  selectedPartnerId: string | null;
  onSelectPartner: (user: StaffUser) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  loading: boolean;
}

export default function ConversationList({
  conversations,
  staffUsers,
  selectedPartnerId,
  onSelectPartner,
  searchQuery,
  onSearchChange,
  loading,
}: Props) {
  // Build a combined list: existing conversations + staff with no conversation yet
  const conversationPartnerIds = new Set(conversations.map((c) => c.partnerId));

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.partnerEmail.toLowerCase().includes(q) ||
      displayName(c.partnerEmail).toLowerCase().includes(q) ||
      c.partnerRole.toLowerCase().includes(q)
    );
  });

  const availableStaff = staffUsers.filter((u) => {
    if (conversationPartnerIds.has(u.id)) return false; // already in conversations
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.email.toLowerCase().includes(q) ||
      displayName(u.email).toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
      {/* Header */}
      <div className="border-b border-slate-100 p-4 dark:border-slate-700">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Conversations</h3>
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="text"
            placeholder="Search staff..."
            aria-label="Search conversations"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 transition-all duration-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-1 p-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl p-3">
                <div className="h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-600" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-600" />
                  <div className="h-2.5 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Existing conversations */}
            {filteredConversations.map((conv) => {
              const staff = staffUsers.find((u) => u.id === conv.partnerId);
              const partnerRole = staff?.role ?? conv.partnerRole;
              return (
                <button
                  key={conv.partnerId}
                  onClick={() =>
                    onSelectPartner(
                      staff ?? { id: conv.partnerId, email: conv.partnerEmail, role: conv.partnerRole },
                    )
                  }
                  className={`flex w-full items-center gap-3 border-b border-slate-50 px-4 py-3 text-left transition-all duration-200 hover:bg-slate-50 dark:border-slate-700/50 dark:hover:bg-slate-700/30 ${
                    selectedPartnerId === conv.partnerId
                      ? 'border-l-2 border-l-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white ${avatarColor(partnerRole)}`}
                    >
                      {displayName(conv.partnerEmail).charAt(0)}
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-800">
                        {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p
                        className={`truncate text-sm ${conv.unreadCount > 0 ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}
                      >
                        {displayName(conv.partnerEmail)}
                        {roleBadge(partnerRole)}
                      </p>
                      <span className="flex-shrink-0 text-[10px] text-slate-400">{timeAgo(conv.lastMessageAt)}</span>
                    </div>
                    <p
                      className={`mt-0.5 truncate text-xs ${conv.unreadCount > 0 ? 'font-medium text-slate-600 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500'}`}
                    >
                      {conv.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Staff without existing conversation */}
            {availableStaff.length > 0 && (
              <>
                <div className="px-4 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Staff
                  </p>
                </div>
                {availableStaff.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => onSelectPartner(user)}
                    className={`flex w-full items-center gap-3 border-b border-slate-50 px-4 py-3 text-left transition-all duration-200 hover:bg-slate-50 dark:border-slate-700/50 dark:hover:bg-slate-700/30 ${
                      selectedPartnerId === user.id
                        ? 'border-l-2 border-l-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : ''
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white ${avatarColor(user.role)}`}
                    >
                      {displayName(user.email).charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                        {displayName(user.email)}
                        {roleBadge(user.role)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">Start a conversation</p>
                    </div>
                  </button>
                ))}
              </>
            )}

            {/* Empty state */}
            {filteredConversations.length === 0 && availableStaff.length === 0 && (
              <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
                <svg
                  className="mb-2 h-10 w-10 text-slate-300 dark:text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <p className="text-xs text-slate-400 dark:text-slate-500">No staff found</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
