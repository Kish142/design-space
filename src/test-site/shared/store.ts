import { create } from "zustand";
import { persist } from "zustand/middleware";

import { clearFiles } from "./files";

export interface TestSettings {
  /** What the site does after Submit. */
  outcome: "success" | "toast" | "no-message" | "error" | "slow" | "hang";
  /** What happens when a file is placed in an upload field. */
  upload: "normal" | "slow" | "fails" | "ignored";
  /** Resumes the site already has from earlier applications. */
  savedResumes: "none" | "one" | "several";
  /** Where the application form lives in the page. */
  structure: "page" | "shadow" | "iframe";
  /** Whether the class names and data attributes are readable or missing. */
  markup: "classic" | "hashed";
  /** Whether each form step appears at once or after a delay. */
  steps: "instant" | "late";
}

export interface StoredResume {
  id: string;
  name: string;
  size: number;
  usedAt: number;
}

export interface Draft {
  screen: number;
  values: Record<string, string>;
  resumeId: string | null;
}

export interface Application {
  /** Set when the site shows the job as applied. A future time means it is still being processed. */
  appliedAt?: number;
  draft?: Draft;
}

export interface Submission {
  id: string;
  at: number;
  jobId: string;
  title: string;
  company: string;
  site: "Job page" | "Company site";
  resumeId: string | null;
  resumeName: string | null;
  coverLetterId: string | null;
  coverLetterName: string | null;
  outcome: TestSettings["outcome"];
}

export const DEFAULT_SETTINGS: TestSettings = {
  outcome: "success",
  upload: "normal",
  savedResumes: "several",
  structure: "page",
  markup: "classic",
  steps: "instant",
};

const DAY = 86_400_000;

function seedResumes(kind: TestSettings["savedResumes"]): StoredResume[] {
  const names = {
    none: [],
    one: ["Test_Candidate_Old_Resume.pdf"],
    several: [
      "Test_Candidate_Old_Resume.pdf",
      "Test_Candidate_Frontend_Lumora.pdf",
      "resume (3).pdf",
      "Test_Candidate_2024.docx",
    ],
  }[kind];
  return names.map((name, index) => ({
    id: `seed-${index}`,
    name,
    size: 84_000 + index * 21_000,
    usedAt: Date.now() - (index + 2) * 6 * DAY,
  }));
}

interface TestSiteState {
  settings: TestSettings;
  activeCaseId: string | null;
  applications: Record<string, Application>;
  savedJobs: string[];
  resumes: StoredResume[];
  submissions: Submission[];
  changeSettings: (change: Partial<TestSettings>) => void;
  startCase: (caseId: string, jobId: string, change: Partial<TestSettings>) => void;
  setApplication: (jobId: string, application: Application) => void;
  toggleSaved: (jobId: string) => void;
  addResume: (resume: StoredResume) => void;
  addSubmission: (submission: Submission) => void;
  resetAll: () => void;
}

export const useTestSite = create<TestSiteState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      activeCaseId: null,
      applications: {},
      savedJobs: [],
      resumes: seedResumes(DEFAULT_SETTINGS.savedResumes),
      submissions: [],
      changeSettings: (change) =>
        set((state) => ({
          settings: { ...state.settings, ...change },
          resumes: change.savedResumes ? seedResumes(change.savedResumes) : state.resumes,
        })),
      startCase: (caseId, jobId, change) =>
        set((state) => {
          const settings = { ...DEFAULT_SETTINGS, ...change };
          const applications = { ...state.applications };
          delete applications[jobId];
          return {
            settings,
            applications,
            activeCaseId: caseId,
            resumes: seedResumes(settings.savedResumes),
          };
        }),
      setApplication: (jobId, application) =>
        set((state) => ({ applications: { ...state.applications, [jobId]: application } })),
      toggleSaved: (jobId) =>
        set((state) => ({
          savedJobs: state.savedJobs.includes(jobId)
            ? state.savedJobs.filter((id) => id !== jobId)
            : [...state.savedJobs, jobId],
        })),
      addResume: (resume) => set((state) => ({ resumes: [resume, ...state.resumes] })),
      addSubmission: (submission) =>
        set((state) => ({ submissions: [submission, ...state.submissions] })),
      resetAll: () => {
        void clearFiles();
        set({
          settings: DEFAULT_SETTINGS,
          activeCaseId: null,
          applications: {},
          savedJobs: [],
          resumes: seedResumes(DEFAULT_SETTINGS.savedResumes),
          submissions: [],
        });
      },
    }),
    { name: "reskit-test-site" },
  ),
);

// Keep every open tab on the same settings, applications and resumes.
window.addEventListener("storage", (event) => {
  if (event.key === "reskit-test-site") void useTestSite.persist.rehydrate();
});
