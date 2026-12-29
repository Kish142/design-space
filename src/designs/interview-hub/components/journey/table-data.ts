import type { Manner, Setup } from "../../studio.types";

/** What each interviewer cares about, and the colour that stands for it. */
export const focusOf: Record<string, { tag: string; tone: string }> = {
  hr: { tag: "Motivation and fit", tone: "teal" },
  lead: { tag: "Depth and decisions", tone: "violet" },
  peer: { tag: "Teamwork", tone: "amber" },
  senior: { tag: "Craft and standards", tone: "blue" },
  design: { tag: "Collaboration", tone: "rose" },
  patient: { tag: "Care and empathy", tone: "rose" },
  director: { tag: "The big picture", tone: "green" },
};
export const mannerMood: Record<Manner, string> = { friendly: "amber", neutral: "green", tough: "rose", quiet: "blue" };

export const presets: { id: string; name: string; note: string; tone: string; people: number; setup: Partial<Setup> }[] = [
  { id: "warm", name: "Warm up", note: "10 min, friendly, with tips", tone: "amber", people: 1, setup: { manner: "friendly", level: "easy", minutes: 10, tips: true, followUps: false } },
  { id: "real", name: "Like the real day", note: "30 min, follow-ups, no tips", tone: "green", people: 1, setup: { manner: "neutral", level: "medium", minutes: 30, tips: false, followUps: true } },
  { id: "stress", name: "Stress test", note: "Panel of three, tough, hard", tone: "rose", people: 3, setup: { manner: "tough", level: "hard", minutes: 20, tips: false, followUps: true } },
];
