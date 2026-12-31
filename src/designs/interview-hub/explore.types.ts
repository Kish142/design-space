import type { CharacterLook, Level } from "./studio.types";

export type Tone = "violet" | "teal" | "info" | "warning" | "green" | "error" | "slate" | "sand";
export type RoleField = { id: string; label: string; tone: Tone; look: CharacterLook; host: string };
export type ExploreRole = { name: string; field: string; tests: [string, string, string]; question: string; sample: string };
/** What the person chose on the Explore page. An empty company means any company. */
export type Pick = { role?: ExploreRole; company: string; level: Level };
export type ReadyPick = Pick & { role: ExploreRole };
export type ExplorePart = "roles" | "companies" | "assessments";

export type SkillQuestion = { ask: string; quote?: string; table?: string[][]; options: string[]; answer: number; why: string };
export type SkillTest = { id: string; label: string; minutes: number; questions: SkillQuestion[] };
/** A questionnaire has statements and is never scored. */
export type Questionnaire = { id: string; label: string; minutes: number; statements: string[] };
export type Assessment = SkillTest | Questionnaire;
export type AssessmentGroup = { id: string; tone: Tone; label: string; note: string; tests: Assessment[] };
