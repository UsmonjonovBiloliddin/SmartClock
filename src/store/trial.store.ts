import { create } from "zustand";
import { subDays } from "date-fns";
import type { Trial, TrialStatus } from "../Types/trial";

interface TrialStore {
  trials: Trial[];
  addTrial: (trial: Trial) => void;
  updateTrial: (trial: Trial) => void;
  deleteTrial: (id: string) => void;
  changeStatus: (id: string, status: TrialStatus) => void;
}

export const useTrialStore = create<TrialStore>((set, get) => ({
  trials: [
    {
      id: crypto.randomUUID(),
      firstName: "Ali",
      lastName: "Karimov",
      telegram: "@alik",
      description: "Frontend ishlar",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 5,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Vali",
      lastName: "Toshmatov",
      telegram: "@vali",
      description: "Backend ishlar",
      startDate: subDays(new Date(), 5).toISOString().split("T")[0],
      totalDays: 4,
      status: "completed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Diyor",
      lastName: "Aliyev",
      telegram: "@diyor",
      description: "UI dizayn",
      startDate: subDays(new Date(), 1).toISOString().split("T")[0],
      totalDays: 6,
      status: "failed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Nilufar",
      lastName: "Xolmatova",
      telegram: "@nilu",
      description: "Marketing testi",
      startDate: subDays(new Date(), 3).toISOString().split("T")[0],
      totalDays: 7,
      status: "paused",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Sardor",
      lastName: "Raxmonov",
      telegram: "@sardor",
      description: "Database sozlash",
      startDate: subDays(new Date(), 1).toISOString().split("T")[0],
      totalDays: 10,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Aziza",
      lastName: "Shodmonova",
      telegram: "@aziza",
      description: "Test yozish",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 8,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Bekzod",
      lastName: "Yoqubov",
      telegram: "@bekzod",
      description: "Dokumentatsiya",
      startDate: subDays(new Date(), 4).toISOString().split("T")[0],
      totalDays: 9,
      status: "failed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Gulnora",
      lastName: "Karimova",
      telegram: "@gulnora",
      description: "Content yaratish",
      startDate: subDays(new Date(), 3).toISOString().split("T")[0],
      totalDays: 6,
      status: "paused",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Jasur",
      lastName: "Ergashev",
      telegram: "@jasur",
      description: "Analitika",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 7,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Nilufar",
      lastName: "Bekmurodova",
      telegram: "@nilufar2",
      description: "UX dizayn",
      startDate: subDays(new Date(), 5).toISOString().split("T")[0],
      totalDays: 5,
      status: "completed",
    },
  ],

  addTrial: (trial) => set({ trials: [...get().trials, trial] }),
  updateTrial: (trial) =>
    set({ trials: get().trials.map((t) => (t.id === trial.id ? trial : t)) }),
  deleteTrial: (id) =>
    set({ trials: get().trials.filter((t) => t.id !== id) }),
  changeStatus: (id, status) =>
    set({
      trials: get().trials.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
            }
          : t
      ),
    }),
}));
