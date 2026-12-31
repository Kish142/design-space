import type { CharacterAction, Manner, Setup } from "../../studio.types";

/** What each interviewer cares about, and the colour that stands for it. */
export const focusOf: Record<string, { tag: string; tone: string }> = {
  hr: { tag: "Motivation and fit", tone: "teal" },
  lead: { tag: "Depth and decisions", tone: "violet" },
  peer: { tag: "Teamwork", tone: "amber" },
  senior: { tag: "Craft and standards", tone: "blue" },
  design: { tag: "Collaboration", tone: "rose" },
  patient: { tag: "Care and empathy", tone: "rose" },
  architect: { tag: "System thinking", tone: "blue" }, quality: { tag: "Testing and risk", tone: "teal" }, founder: { tag: "Speed and focus", tone: "amber" }, customer: { tag: "Customer view", tone: "violet" },
  safety: { tag: "Safety and risk", tone: "blue" }, educator: { tag: "Learning", tone: "teal" }, emergency: { tag: "Under pressure", tone: "amber" }, pharmacist: { tag: "Medicines", tone: "violet" },
  "ai-orbit": { tag: "Depth", tone: "violet" }, "ai-pulse": { tag: "Speed", tone: "rose" }, "ai-prism": { tag: "Other views", tone: "blue" }, "ai-echo": { tag: "Evidence", tone: "amber" }, "ai-atlas": { tag: "Job match", tone: "green" }, "ai-calm": { tag: "Confidence", tone: "teal" },
  "ai-arjun": { tag: "Depth", tone: "violet" }, "ai-meera": { tag: "Evidence", tone: "amber" }, "ai-kofi": { tag: "Other views", tone: "blue" }, "ai-elena": { tag: "Job match", tone: "teal" }, "ai-kenji": { tag: "Speed", tone: "rose" }, "ai-zara": { tag: "Confidence", tone: "green" },
  director: { tag: "The big picture", tone: "green" },
};
export const mannerMood: Record<Manner, string> = { friendly: "amber", neutral: "green", tough: "rose", quiet: "blue" };

export const mannerAction: Record<Manner, CharacterAction> = { friendly: "smiling", neutral: "listening", tough: "doubting", quiet: "thinking" };
/** One worked example per job, to show what follow-ups and tips do. */
export const afterAnswer: Record<string, { answer: string; follow: string; tip: string }> = {
  developer: { answer: "I made the page 35% faster.", follow: "How did you measure that?", tip: "Say what the time was before and after." },
  general: { answer: "I solved the problem the same day.", follow: "What did you do first?", tip: "Say what changed because of you." },
  nurse: { answer: "I noticed the patient was getting worse.", follow: "What did you see first?", tip: "Say what you checked and who you told." },
};
export const actions: { id: CharacterAction; label: string }[] = [
  { id: "speaking", label: "Asking" }, { id: "listening", label: "Listening" }, { id: "nodding", label: "Agreeing" }, { id: "smiling", label: "Smiling" }, { id: "thinking", label: "Thinking" }, { id: "doubting", label: "Doubting" },
];

export const presets: { id: string; name: string; note: string; tone: string; people: number; setup: Partial<Setup> }[] = [
  { id: "warm", name: "Warm up", note: "10 min, friendly, with tips", tone: "amber", people: 1, setup: { manner: "friendly", level: "easy", minutes: 10, tips: true, followUps: false } },
  { id: "real", name: "Like the real day", note: "30 min, follow-ups, no tips", tone: "green", people: 1, setup: { manner: "neutral", level: "medium", minutes: 30, tips: false, followUps: true } },
  { id: "stress", name: "Stress test", note: "Panel of three, tough, hard", tone: "rose", people: 3, setup: { manner: "tough", level: "hard", minutes: 20, tips: false, followUps: true } },
];
