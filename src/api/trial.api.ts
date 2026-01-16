import type { Trial } from "../Types/trial";
import { fakeDb } from "./fakeDb";

const KEY = "smart_trials";

export const TrialAPI = {
  getAll(): Promise<Trial[]> {
    return Promise.resolve(fakeDb.get<Trial>(KEY));
  },

  create(trial: Trial): Promise<Trial> {
    const trials = fakeDb.get<Trial>(KEY);
    fakeDb.set(KEY, [...trials, trial]);
    return Promise.resolve(trial);
  },

  update(trial: Trial): Promise<Trial> {
    const trials = fakeDb.get<Trial>(KEY).map(t =>
      t.id === trial.id ? trial : t
    );
    fakeDb.set(KEY, trials);
    return Promise.resolve(trial);
  },

  delete(id: string): Promise<void> {
    const trials = fakeDb.get<Trial>(KEY).filter(t => t.id !== id);
    fakeDb.set(KEY, trials);
    return Promise.resolve();
  },
};
