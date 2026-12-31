import type { CharacterLook, Level } from "./studio.types";

export type Tone = "violet" | "teal" | "info" | "warning" | "green" | "error";
export type RoleField = { id: string; label: string; tone: Tone; look: CharacterLook; host: string };
export type ExploreRole = { name: string; field: string; tests: [string, string, string]; question: string; sample: string };
export type Industry = { id: string; label: string; tone: Tone; companies: string[] };
/** What the person chose on the Explore page. An empty company means any company. */
export type Pick = { role: ExploreRole; company: string; level: Level };

export type SkillQuestion = { ask: string; quote?: string; table?: string[][]; options: string[]; answer: number; why: string };
export type SkillTest = { id: string; label: string; note: string; tone: Tone; minutes: number; questions: SkillQuestion[] };
