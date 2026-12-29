import type { ApplicationStatus } from "../job-applications/application.types";

export type Provider = "gmail" | "outlook";
export type Stage = Extract<ApplicationStatus, "applied" | "shortlisted" | "interviewing" | "offer" | "rejected">;
export type Kind = "interview" | "shortlisted" | "opportunity" | "offer" | "received" | "assessment" | "question" | "rejected";

/** A paragraph is plain text, or text with the phrase ResKit relied on marked. */
export type Paragraph = string | { before: string; evidence: string; after: string };
export type Draft = { friendly: string; formal: string; short: string };
export type Tone = keyof Draft;
export type Slot = { day: string; date: string; time: string; label: string };

/** A job with no applied date is not in Job Applications yet. */
export type Job = { location: string; mode: string; applied?: string; source?: string };

export type Conversation = {
  id: string;
  kind: Kind;
  company: string;
  initials: string;
  /** Company logo. Initials are shown when there is none. */
  logo?: string;
  role: string;
  provider: Provider;
  sender: string;
  senderInitials: string;
  senderRole: string;
  address: string;
  subject: string;
  day: string;
  time: string;
  /** What the person has to do. Absent when ResKit handled it. */
  action?: string;
  body: Paragraph[];
  job?: Job;
  facts: { label: string; value: string }[];
  stage?: Stage;
  move?: { from: Stage; to: Stage };
  slots?: Slot[];
  /** Jobs the email could be about. At most one is the best match. */
  candidates?: { id: string; role: string; job: Job; best?: boolean }[];
  draft?: Draft;
  unread?: boolean;
  starred?: boolean;
};

/** What the person has done with a conversation. */
export type Outcome = { stage?: Stage; undone?: boolean; sent?: boolean; settled?: string };
