export interface Notification {
  id: string;
  trialId: string;
  userName: string;
  daysLeft: number;

  // ✅ shu kerak, pruneToDate uchun
  dateISO: string; // masalan: "2026-01-18"
}
