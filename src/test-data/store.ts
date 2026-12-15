import { create } from "zustand";
import type { TestDataAdapter } from "./types";

type Store = { adapters: Record<string, TestDataAdapter>; register: (key: string, adapter: TestDataAdapter) => () => void };
export const useTestData = create<Store>(set => ({
  adapters: {},
  register: (key, adapter) => {
    set(state => ({ adapters: { ...state.adapters, [key]: adapter } }));
    return () => set(state => {
      if (state.adapters[key] !== adapter) return state;
      const adapters = { ...state.adapters }; delete adapters[key]; return { adapters };
    });
  },
}));
