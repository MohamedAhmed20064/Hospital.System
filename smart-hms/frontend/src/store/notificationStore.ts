/**
 * Notification store — Zustand-based real-time notification state
 * @provoheal-redesign
 */
import { create } from 'zustand';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  timestamp: Date;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

let nextId = 1;

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'seed-1',
    title: 'New Appointment',
    message: 'Brooklyn Simmons scheduled for 3:00 PM today.',
    type: 'info',
    read: false,
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: 'seed-2',
    title: 'Lab Result Ready',
    message: 'Blood work results for Cameron Williamson are now available.',
    type: 'success',
    read: false,
    timestamp: new Date(Date.now() - 22 * 60 * 1000),
  },
  {
    id: 'seed-3',
    title: 'High No-Show Risk',
    message: 'AI detected 3 appointments with >70% no-show probability.',
    type: 'warning',
    read: false,
    timestamp: new Date(Date.now() - 45 * 60 * 1000),
  },
  {
    id: 'seed-4',
    title: 'System Update',
    message: 'Smart HMS v2.4 deployed successfully.',
    type: 'info',
    read: true,
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: 'seed-5',
    title: 'Prescription Expired',
    message: 'Darlene Robertson\'s Ibuprofen prescription has expired.',
    type: 'error',
    read: true,
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
];

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: SEED_NOTIFICATIONS,
  unreadCount: SEED_NOTIFICATIONS.filter((n) => !n.read).length,

  addNotification: (n) =>
    set((state) => {
      const notification: Notification = {
        ...n,
        id: `notif-${nextId++}`,
        read: false,
        timestamp: new Date(),
      };
      const notifications = [notification, ...state.notifications];
      return { notifications, unreadCount: notifications.filter((x) => !x.read).length };
    }),

  markAsRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      );
      return { notifications, unreadCount: notifications.filter((x) => !x.read).length };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  removeNotification: (id) =>
    set((state) => {
      const notifications = state.notifications.filter((n) => n.id !== id);
      return { notifications, unreadCount: notifications.filter((x) => !x.read).length };
    }),

  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));
