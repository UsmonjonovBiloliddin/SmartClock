export type TrialStatus = "active" | "completed" | "failed" | "paused";

export interface Trial {
  id: string;
  firstName: string;
  lastName: string;
  status: TrialStatus;
  startDate: string; // ISO string
  totalDays: number;
  telegram?: string;
  description?: string;
}
