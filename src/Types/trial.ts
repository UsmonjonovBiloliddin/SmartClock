export type TrialStatus = "active" | "completed" | "failed" | "paused";

export interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  telegram: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  totalDays: number;
  status: TrialStatus;
}
