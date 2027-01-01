import type { ArtName } from "../components/Art";
import { allProfiles } from "./jobs";

export type Pace = 5 | 10 | 15 | 30;
export type Hard = "skills" | "work" | "examples" | "pay" | "";

/** An interview as the user tells it to us. "Interview" is the round when they do not know it yet. */
export type Interview = { company: string; role: string; round: string; date: string; time: string };

/** The answers that the plan is made from. */
export type Answers = {
  role: string;
  pace: Pace;
  /** Monday first. */
  days: boolean[];
  hard: Hard;
};

export const startAnswers = (pace: Pace): Answers => ({ role: allProfiles, pace, days: Array(7).fill(true), hard: "" });

export const paces: [Pace, string][] = [[5, "1 small step"], [10, "1 or 2 steps"], [15, "2 or 3 steps"], [30, "5 or 6 steps"]];
export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const unknownRound = "Interview";

export const hardest: { id: Hard; name: string; note: string; art: ArtName }[] = [
  { id: "skills", name: "Technical questions", note: "Skill checks come first", art: "test" },
  { id: "work", name: "Talking about my work", note: "Speaking comes first", art: "mic" },
  { id: "examples", name: "Giving real examples", note: "Examples come first", art: "note" },
  { id: "pay", name: "Pay and notice", note: "We prepare this answer first", art: "role" },
  { id: "", name: "I’m not sure", note: "We start with your skills", art: "idea" },
];

export const roleText = (role: string) => (role === allProfiles ? "Both of your roles" : role);
export function daysText(days: boolean[]) {
  const count = days.filter(Boolean).length;
  return count === 7 ? "every day" : `${count} ${count === 1 ? "day" : "days"} a week`;
}
