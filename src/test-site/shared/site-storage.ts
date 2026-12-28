import type { StateStorage } from "zustand/middleware";

/**
 * Local storage, which all tabs share. When it is full, for example of data from the design
 * workspace on the same address, the state is kept for this tab only instead of being lost.
 */
export const siteStorage: StateStorage = {
  getItem: (name) => sessionStorage.getItem(name) ?? localStorage.getItem(name),
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
      sessionStorage.removeItem(name);
    } catch {
      try {
        sessionStorage.setItem(name, value);
      } catch {
        console.warn("The test site can't save its state, because this browser's storage is full.");
      }
    }
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
  },
};
