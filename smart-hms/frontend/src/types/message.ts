export interface Message {
  id: string;
  senderId: string;
  senderRole: 'RECEPTIONIST' | 'DOCTOR' | 'ADMIN';
  receiverId: string;
  receiverRole: 'DOCTOR' | 'RECEPTIONIST' | 'ADMIN';
  content: string;
  read: boolean;
  readAt: string | null;
  patientId: string | null;
  appointmentId: string | null;
  createdAt: string;
  sender: StaffUser;
  receiver: StaffUser;
}

export interface StaffUser {
  id: string;
  email: string;
  role: string;
}

export interface Conversation {
  partnerId: string;
  partnerEmail: string;
  partnerRole: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface SendMessagePayload {
  receiverId: string;
  content: string;
  patientId?: string;
  appointmentId?: string;
}
