import type { PortraitLook } from "./studio.types";

export type JourneyView = "explore" | "route" | "rounds" | "room" | "live" | "report" | "practise" | "scenario" | "stories" | "replay" | "readiness" | "intelligence" | "mcq" | "coding";
export type FaceStyle = "three" | "professional" | "cartoon" | "initials" | "voice";
export type Round = { id: string; name: string; date: string; seatId: string; done: boolean; tests: string[] };
export type Person = { id: string; look: PortraitLook; name: string; job: string; asks: string };
export type ScenarioChoice = { text: string; result: string; scores: [number, number, number] };
export type Scenario = { id: string; title: string; setting: string; measures: [string, string, string]; steps: { who: string; says: string; choices: ScenarioChoice[] }[] };
export type Story = { id: string; title: string; situation: string; task: string; action: string; result: string; answers: string[] };
export type Requirement = { skill: string; words: string[]; claimId?: string; storyId?: string; question: string };
export type JourneyJob = {
  id: "developer" | "nurse";
  rounds: Round[];
  extraPeople: Person[];
  followUps: Record<string, { ask: string; sample: string }>;
  scenarios: Scenario[];
  stories: Story[];
  storyQuestions: string[];
  jobAd: string;
  requirements: Requirement[];
};
