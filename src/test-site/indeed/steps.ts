import { RESUME_TYPES } from "../shared/upload";
import type { IndeedJob, Question } from "./jobs";

export const FILE_TYPES = [...RESUME_TYPES, ".rtf", ".txt"];

export interface Step {
  kind: "contact" | "resume" | "questions" | "experience" | "review";
  /** The end of the step's address. */
  path: string;
  heading: string;
  questions: Question[];
}

const CONTACT: Question[] = [
  { name: "names.first-name", label: "First name", kind: "text", required: true },
  { name: "names.last-name", label: "Last name", kind: "text", required: true },
  { name: "phone", label: "Phone number (optional)", kind: "text" },
  { name: "location", label: "City (optional)", kind: "text" },
];

const EXPERIENCE: Question[] = [
  { name: "job-title", label: "Job title", kind: "text", required: true },
  { name: "company-name", label: "Company", kind: "text", required: true },
];

/** The resume made from the account's profile instead of a file. */
export const PROFILE_RESUME = { id: "profile", name: "Test Jobs Resume" };

/** What the account already knows. The job is an old one, so it may not be the relevant one. */
export const SAVED_ANSWERS: Record<string, string> = {
  "names.first-name": "Test",
  "names.last-name": "Candidate",
  phone: "9000000000",
  location: "Pune",
  "job-title": "Junior Developer",
  "company-name": "Kestrel Freight",
};

export function stepsOf(job: IndeedJob): Step[] {
  return [
    {
      kind: "contact",
      path: "contact-info-module",
      heading: "Add your contact information",
      questions: CONTACT,
    },
    {
      kind: "resume",
      path: "resume-selection-module/resume-selection",
      heading: "Add a resume for the employer",
      questions: [],
    },
    ...(job.questionPages ?? []).map((questions, index): Step => ({
      kind: "questions",
      path: `questions-module/questions/${index + 1}`,
      heading: `Answer these questions from ${job.company}`,
      questions,
    })),
    ...(job.asksExperience
      ? [
          {
            kind: "experience" as const,
            path: "resume-module/relevant-experience",
            heading: "Enter a job that shows relevant experience",
            questions: EXPERIENCE,
          },
        ]
      : []),
    {
      kind: "review",
      path: "review-module",
      heading: "Please review your application",
      questions: [],
    },
  ];
}
