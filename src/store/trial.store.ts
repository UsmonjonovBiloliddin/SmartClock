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
      firstName: "Emma",
      lastName: "Johnson",
      telegram: "@emmaj",
      description: "Frontend development tasks",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 5,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Ozodbek",
      lastName: "Aliyev",
      telegram: "@mikew",
      description: "Backend development work",
      startDate: subDays(new Date(), 5).toISOString().split("T")[0],
      totalDays: 4,
      status: "completed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Dilfuza",
      lastName: "Ravshanova",
      telegram: "@sophiab",
      description: "UI design implementation",
      startDate: subDays(new Date(), 1).toISOString().split("T")[0],
      totalDays: 6,
      status: "failed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Otabek",
      lastName: "Asqarov",
      telegram: "@jamesd",
      description: "Marketing campaign testing",
      startDate: subDays(new Date(), 3).toISOString().split("T")[0],
      totalDays: 7,
      status: "paused",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Oybek",
      lastName: "Soliyev",
      telegram: "@oliviam",
      description: "Database configuration",
      startDate: subDays(new Date(), 1).toISOString().split("T")[0],
      totalDays: 10,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Biloliddin",
      lastName: "Shukurov",
      telegram: "@willw",
      description: "Unit test writing",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 8,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Shukurullo",
      lastName: "Qurbonov",
      telegram: "@isabellam",
      description: "Project documentation",
      startDate: subDays(new Date(), 4).toISOString().split("T")[0],
      totalDays: 9,
      status: "failed",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Ozoda",
      lastName: "Qurbonova",
      telegram: "@benjamint",
      description: "Content creation",
      startDate: subDays(new Date(), 3).toISOString().split("T")[0],
      totalDays: 6,
      status: "paused",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Nafisa",
      lastName: "Azizova",
      telegram: "@charlottea",
      description: "Data analytics",
      startDate: subDays(new Date(), 2).toISOString().split("T")[0],
      totalDays: 7,
      status: "active",
    },
    {
      id: crypto.randomUUID(),
      firstName: "Gulnora",
      lastName: "Sulaymonova",
      telegram: "@danielt",
      description: "UX design research",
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