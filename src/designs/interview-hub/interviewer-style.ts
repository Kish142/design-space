import { createContext } from "react";

export type InterviewerStyle = "professional" | "cartoon" | "monogram";

export const InterviewerStyleContext = createContext<{ style: InterviewerStyle; choosable: boolean; setStyle: (style: InterviewerStyle) => void }>({ style: "professional", choosable: false, setStyle: () => {} });
