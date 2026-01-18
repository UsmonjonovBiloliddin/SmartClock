// src/Types/trial.ts
export type TrialStatus = "active" | "completed" | "failed" | "paused";

export interface Trial {
  id: string;
  firstName: string;
  lastName: string;

  telegram?: string;
  description?: string;

  startDate: string;   // "yyyy-MM-dd"
  endDate?: string;    // "yyyy-MM-dd" (optional)

  totalDays: number;   // doim bor
  status: TrialStatus;

  progress?: number;
}
