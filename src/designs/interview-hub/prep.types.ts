export type AreaId = "knowledge" | "problem" | "communication" | "experience" | "judgment" | "role";
export type ClaimStatus = "defended" | "shaky" | "untested";
export type GoalId = "measure" | "problem" | "action" | "result";

export type PrepRound = { id: string; name: string; state: "done" | "next" | "later"; when: string; tests: AreaId[] };

/** Level: 0 not started, 1 starting, 2 developing, 3 ready. Based on practice answers only. */
export type PrepArea = { id: AreaId; checks: string; level: 0 | 1 | 2 | 3; answers: number };

export type ClaimQuestion = {
  goal: GoalId;
  ask: string;
  /** Example transcript used when the preview "records" an answer. */
  sample: string;
  /** Example transcript for the follow-up. */
  better?: string;
};

export type ResumeClaim = { id: string; text: string; status: ClaimStatus; honest: string; questions: ClaimQuestion[] };
export type PrepFormat = { id: string; name: string; detail: string; minutes: number; path?: string };
export type CareerStory = { id: string; title: string; fits: string[] };

export type PrepJob = {
  id: string;
  role: string;
  place: string;
  resume: { title: string; employer: string; years: string };
  interviewer: { name: string; job: string; tone: "rose" | "teal" };
  rounds: PrepRound[];
  areas: PrepArea[];
  claims: ResumeClaim[];
  formats: PrepFormat[];
  stories: CareerStory[];
};

export type PrepAnswer = { goal: GoalId; ask: string; text: string; clear: boolean; followedUp: boolean };
