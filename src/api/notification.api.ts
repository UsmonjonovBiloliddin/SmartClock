import type { Notification } from "../Types/notification";
import { fakeDb } from "./fakeDb";

const KEY = "smart_notifications";

export const NotificationAPI = {
  getAll(): Notification[] {
    return fakeDb.get<Notification>(KEY);
  },

  push(notification: Notification) {
    const list = fakeDb.get<Notification>(KEY);
    fakeDb.set(KEY, [notification, ...list]);
  },

  markRead(id: string) {
    const list = fakeDb.get<Notification>(KEY).map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    fakeDb.set(KEY, list);
  },
};
