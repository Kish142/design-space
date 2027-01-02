import { createContext, useContext } from "react";
import type { HomeCase, HomeState, Handover } from "../data/home-state";

export type HomeActions = {
  state: HomeState;
  /** Change a copy of the state. */
  update: (change: (state: HomeState) => void) => void;
  /** Follow another application or interview. */
  selectJob: (index: number) => void;
  /** Say that a button leads to a screen that is not designed yet. With the name of a step, it opens the skill test or the speaking practice when there is a sample for it. */
  preview: (screen: string, step?: string) => void;
  notify: (message: string) => void;
  /** Open another Home page, for example after the interview is finished. */
  openCase: (page: HomeCase, handover?: Handover) => void;
};

export const HomeContext = createContext<HomeActions | null>(null);

export function useHome() {
  const value = useContext(HomeContext);
  if (!value) throw new Error("useHome needs the Practice Hub home page around it");
  return value;
}
