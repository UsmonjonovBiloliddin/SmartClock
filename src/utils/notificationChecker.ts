import { useNotificationStore } from "../store/notification.store";
import { parseISO, differenceInDays } from "date-fns";
import type { Trial } from "../Types/trial";

export function checkNotifications(trials: Trial[]) {
  const addNotification = useNotificationStore.getState().addNotification;

  trials.forEach((trial) => {
    const daysLeft =
      trial.totalDays - differenceInDays(new Date(), parseISO(trial.startDate));

    if ([3, 2, 1].includes(daysLeft)) {
      // faqat bir martalab qo'shilishi uchun tekshir
      const exists = useNotificationStore
        .getState()
        .notifications.find(
          (n) => n.trialId === trial.id && n.daysLeft === daysLeft,
        );

      if (!exists) {
        addNotification({
          id: crypto.randomUUID(),
          trialId: trial.id,
          userName  : trial.firstName,
          daysLeft,
          dateISO: new Date().toISOString().slice(0, 10), // "YYYY-MM-DD"
        });

        // notification ovozi
        new Audio("/notification.mp3").play();
      }
    }
  });
}
