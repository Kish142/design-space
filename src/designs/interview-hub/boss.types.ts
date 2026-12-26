export type BossScenarioId = "support" | "developer";
export type AnswerMode = "video" | "voice" | "written";
export type BossStep = "check" | "explain" | "result" | "proof";

export type DraftLine = {
  id: string;
  text: string;
  /** Present only when the AI helper made a mistake on this line. */
  mistake?: { why: string; correct: string };
};

export type BossScenario = {
  id: BossScenarioId;
  role: string;
  title: string;
  person: { name: string; detail: string; message: string };
  factsTitle: string;
  facts: { label: string; value: string }[];
  draftTitle: string;
  code: boolean;
  lines: DraftLine[];
  reasons: string[];
  explainPrompt: string;
  earnedLine: string;
};

export type Flag = { reason: string; fix: string };
export type Flags = Record<string, Flag>;
export type Explanation = { mode: AnswerMode; seconds?: number; text?: string };

export type Proof = { title: string; summary: string; date: string; mode: AnswerMode; length: string; shared: boolean; isNew?: boolean };
export type ResumeLine = { id: string; text: string; proof?: Proof };
export type ProofProfile = { headline: string; place: string; lines: ResumeLine[] };
