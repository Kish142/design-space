export type PracticeType = "mcq" | "written" | "interview" | "coding";
export type AssessmentStatus = "ongoing" | "pending" | "completed";

export type Assessment = {
  id: string;
  title: string;
  type: PracticeType;
  skill: string;
  status: AssessmentStatus;
  /** Linked job application, when the assessment was prepared for one. */
  jobId?: string;
  questions: number;
  answered: number;
  maxMarks: number;
  /** Set only once the assessment is completed. */
  marks?: number;
  minutes: number;
  /** Relative label, such as "Yesterday". Lists are ordered newest first. */
  when: string;
};

export type PlanStep = {
  id: string;
  title: string;
  type: PracticeType;
  state: "done" | "current" | "todo";
  detail: string;
  minutes: number;
};

export type HubJob = {
  id: string;
  company: string;
  title: string;
  status: "interviewing" | "shortlisted";
  stage: string;
  round?: string;
  /** Missing until the interview is scheduled. */
  interview?: { daysLeft: number; date: string; time: string; format: string };
  plan: PlanStep[];
  skills: string[];
};

export type SkillLevel = "strong" | "developing" | "needs-work" | "not-enough-data";

export type SkillSummary = {
  name: string;
  marks: number;
  maxMarks: number;
  questions: number;
  assessments: number;
  percent: number;
  /** Latest result minus the earliest one, in points. Undefined with a single result. */
  change?: number;
  level: SkillLevel;
};
