import type { AnswerMode } from "./boss.types";

export type StudioView = "home" | "custom" | "live" | "report" | "mcq" | "coding";
export type Level = "easy" | "medium" | "hard";
export type PortraitLook = "slate" | "forest" | "plum";
export type Seat = { id: string; look: PortraitLook; name: string; job: string };

export type Moment = {
  id: string;
  label: string;
  /** Share of the interview this part takes. */
  weight: number;
  seatId: string;
  question: string;
  sample: string;
  rating: number;
  pace: number;
  camera: number;
  good: string;
  next: string;
};

export type PastSession = { id: string; date: string; title: string; level: Level; questions: number; content: number; communication: number; pace: number; camera: number; fillers: number };
export type McqItem = { id: string; level: Level; ask: string; options: string[]; answer: number; why: string; source: string };
export type CodeTest = { label: string; args: unknown[]; expected: unknown };
export type CodeTask = { id: string; level: Level; title: string; brief: string; fn: string; starter: string; tests: CodeTest[] };

export type StudioJob = {
  id: "developer" | "nurse";
  role: string;
  place: string;
  round: string;
  seats: Seat[];
  moments: Moment[];
  sessions: PastSession[];
  mcq: McqItem[];
  coding: CodeTask[];
};

export type Setup = { role: string; mode: AnswerMode; level: Level; minutes: number; seatIds: string[]; momentIds: string[]; tips: boolean; jobAd: string };
