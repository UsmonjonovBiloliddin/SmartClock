import { create } from "zustand";
import type { Notification } from "../Types/notification";

interface NotificationState {
  notifications: Notification[];

  addNotification: (n: Notification) => void;
  removeNotification: (id: string) => void;

  // ✅ faqat bugungi (yoki berilgan) kun notificationlarini qoldiradi
  pruneToDate: (dateISO: string) => void;

  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],

  addNotification: (n) =>
    set((state) => {
      // ✅ duplicate bo'lmasin (id bo'yicha)
      if (state.notifications.some((x) => x.id === n.id)) return state;
      return { notifications: [n, ...state.notifications] };
    }),

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  pruneToDate: (dateISO) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.dateISO === dateISO),
    })),

  clearAll: () => set({ notifications: [] }),
}));
