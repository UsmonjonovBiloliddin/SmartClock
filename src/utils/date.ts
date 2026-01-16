import { differenceInDays } from "date-fns";

export function getRemainingDays(startDate: string, totalDays: number) {
  const start = new Date(startDate);
  const today = new Date();
  const end = new Date(start);
  end.setDate(end.getDate() + totalDays);
  const diff = differenceInDays(end, today);
  return diff > 0 ? diff : 0;
}
