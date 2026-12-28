import { createContext } from "react";

export type InterviewerStyle = "professional" | "cartoon";

export const InterviewerStyleContext = createContext<{ style: InterviewerStyle; setStyle: (style: InterviewerStyle) => void }>({ style: "professional", setStyle: () => {} });
