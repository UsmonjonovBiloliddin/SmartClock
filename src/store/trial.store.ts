// src/store/trial.store.ts
import { create } from "zustand";
import type { Trial, TrialStatus } from "../Types/trial";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const toISODate = (d: Date) => d.toISOString().split("T")[0];
const parseISODateLocalStart = (iso: string) => new Date(`${iso}T00:00:00`);

const diffDaysInclusive = (startISO: string, endISO: string) => {
  const start = parseISODateLocalStart(startISO).getTime();
  const end = parseISODateLocalStart(endISO).getTime();
  const days = Math.floor((end - start) / MS_PER_DAY) + 1;
  return Math.max(1, days);
};

const addDaysISO = (startISO: string, days: number) => {
  const d = parseISODateLocalStart(startISO);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

// ✅ Store saqlaydigan type: endDate DOIM bor
export type TrialStored = Omit<Trial, "endDate" | "totalDays"> & {
  endDate: string;
  totalDays: number;
};

// ✅ UI/Modal yuboradigan type: endDate bo'lishi ham, bo'lmasligi ham mumkin
export type TrialInput = Omit<Trial, "endDate" | "totalDays"> & {
  endDate?: string;
  totalDays?: number;
};

const safeUUID = () => {
  // crypto bo'lmasa ham yiqilmasin
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
};

const normalizeTrial = (t: TrialInput): TrialStored => {
  const startDate = t.startDate;

  // 1) endDate BERILGAN bo'lsa => totalDaysni endDate-startDate dan aniq chiqaramiz
  if (t.endDate && t.endDate.trim().length > 0) {
    const endDate = t.endDate;
    const fixedTotalDays = diffDaysInclusive(startDate, endDate);

    return {
      ...(t as Omit<TrialInput, "endDate" | "totalDays">),
      endDate,
      totalDays: fixedTotalDays,
    };
  }

  // 2) endDate YO'Q bo'lsa => totalDaysga qarab endDate yasaymiz
  const safeTotalDays = Math.max(1, Number(t.totalDays ?? 1));
  const endDate = addDaysISO(startDate, safeTotalDays - 1);

  return {
    ...(t as Omit<TrialInput, "endDate" | "totalDays">),
    endDate,
    totalDays: safeTotalDays,
  };
};

interface TrialStore {
  trials: TrialStored[];
  addTrial: (trial: TrialInput) => void;
  updateTrial: (trial: TrialInput & { id: string }) => void;
  deleteTrial: (id: string) => void;
  changeStatus: (id: string, status: TrialStatus) => void;
}

export const useTrialStore = create<TrialStore>((set, get) => ({
  trials: [
    normalizeTrial({
      id: safeUUID(),
      firstName: "Emma",
      lastName: "Johnson",
      telegram: "@emmaj",
      description: "Frontend development tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 5 - 1), // 3 kun
      status: "active",
    }),

    normalizeTrial({
      id: safeUUID(),
      firstName: "Otabek",
      lastName: "Qodirov",
      telegram: "@Qodirov",
      description: "Frontend development tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 3 - 1), // 3 kun
      status: "active",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Dilshod",
      lastName: "Qambarov",
      telegram: "@Dilshod",
      description: "3D design tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 11 - 1), // 3 kun
      status: "paused",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Gulruh",
      lastName: "Imonova",
      telegram: "@emmaj",
      description: "Design tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 9 - 1), // 3 kun
      status: "completed",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Umida",
      lastName: "Eraliyeva",
      telegram: "@Eraliyeva",
      description: "Backend development tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 6 - 1), // 3 kun
      status: "failed",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Doniyor",
      lastName: "Umaraliyev",
      telegram: "@Doniyor",
      description: "Media design tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 1 - 1), // 3 kun
      status: "active",
    }),
     normalizeTrial({
      id: safeUUID(),
      firstName: "Boburjon",
      lastName: "Mamajonov",
      telegram: "@Buburello",
      description: "Ofitsandi",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 2 - 1), // 3 kun
      status: "paused",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Sherzod",
      lastName: "Azimov",
      telegram: "@Sherzod",
      description: "Manager",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 6 - 1), // 3 kun
      status: "paused",
    }),
    normalizeTrial({
      id: safeUUID(),
      firstName: "Doniyor",
      lastName: "Umaraliyev",
      telegram: "@Doniyor",
      description: "Media design tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 7 - 1), // 3 kun
      status: "active",
    }),
     normalizeTrial({
      id: safeUUID(),
      firstName: "Boburjon",
      lastName: "Mamajonov",
      telegram: "@Buburello",
      description: "Ofitsandi",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 2 - 1), // 3 kun
      status: "paused",
    }),


    normalizeTrial({
      id: safeUUID(),
      firstName: "Emma",
      lastName: "Johnson",
      telegram: "@emmaj",
      description: "Frontend development tasks",
      startDate: toISODate(new Date()),
      endDate: addDaysISO(toISODate(new Date()), 5 - 1), // 3 kun
      status: "active",
    }),
  ],

  addTrial: (trial) => {
    const normalized = normalizeTrial({
      ...trial,
      id: trial.id ?? safeUUID(), // agar kelmasa generatsiya
    });
    set({ trials: [...get().trials, normalized] });
  },

  updateTrial: (trial) => {
    const normalized = normalizeTrial(trial);
    set({
      trials: get().trials.map((t) => (t.id === normalized.id ? normalized : t)),
    });
  },

  deleteTrial: (id) =>
    set({ trials: get().trials.filter((t) => t.id !== id) }),

  changeStatus: (id, status) =>
    set({
      trials: get().trials.map((t) => (t.id === id ? { ...t, status } : t)),
    }),
}));
