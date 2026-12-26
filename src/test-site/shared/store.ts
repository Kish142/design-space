import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { clearFiles } from "./files";
import { siteStorage } from "./site-storage";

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
  /** The Naukri-style account that is applying. */
  account: "normal" | "limit" | "limit-silent" | "signed-out";
  /** The account's profiles, on sites that apply with one. Each holds one resume. */
  profiles: "one" | "several" | "no-resume";
  /** Whether the Greenhouse-style form asks for an emailed code after Submit. */
  securityCode: "off" | "on";
  /** What the forms that read resumes do with the text of an attached resume. */
  parsing: "correct" | "wrong" | "unreadable";
  /** Whether the person is signed in, on sites that ask for it when applying. */
  session: "signed-in" | "signed-out" | "expires";
}

export interface SiteProfile {
  id: string;
  name: string;
  headline: string;
  resume: StoredResume | null;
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
  /** The files uploaded so far, by the field they belong to. */
  files?: Record<string, { id: string; name: string }>;
}

export interface Application {
  /** Set when the site shows the job as applied. A future time means it is still being processed. */
  appliedAt?: number;
  draft?: Draft;
  /** Set when the tester pressed "Not interested", which takes the job off the list. */
  dismissed?: boolean;
  /** Set when the tester withdrew an application they had sent. */
  withdrawn?: boolean;
  /** Set when the tester pressed "I am interested" on a walk-in job. */
  interested?: boolean;
}

export interface Submission {
  id: string;
  at: number;
  jobId: string;
  title: string;
  company: string;
  site:
    | "LinkedIn-style"
    | "Naukri-style"
    | "Greenhouse-style"
    | "Lever-style"
    | "Workday-style"
    | "Ashby-style"
    | "Indeed-style"
    | "Foundit-style"
    | "Instahyre-style"
    | "Wellfound-style"
    | "SmartRecruiters-style"
    | "SuccessFactors-style"
    | "iCIMS-style"
    | "Taleo-style"
    | "Company site";
  resumeId: string | null;
  resumeName: string | null;
  coverLetterId: string | null;
  coverLetterName: string | null;
  /** More files sent through the same field as the resume. */
  otherFiles?: { id: string; name: string }[];
  outcome: TestSettings["outcome"];
  /** Until then the application can be undone, and a new profile resume takes the place of its own. */
  undoUntil?: number;
}

export const DEFAULT_SETTINGS: TestSettings = {
  outcome: "success",
  upload: "normal",
  savedResumes: "several",
  structure: "page",
  markup: "classic",
  steps: "instant",
  account: "normal",
  profiles: "one",
  securityCode: "off",
  parsing: "correct",
  session: "signed-in",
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

function seedProfiles(kind: TestSettings["profiles"]): SiteProfile[] {
  const resume = (name: string, days: number): StoredResume => ({
    id: `seed-${name}`,
    name,
    size: 96_000,
    usedAt: Date.now() - days * DAY,
  });
  const main: SiteProfile = {
    id: "profile-1",
    name: "Frontend Developer",
    headline: "Frontend developer with 4 years of experience in React and TypeScript",
    resume: kind === "no-resume" ? null : resume("Test_Candidate_Profile_Resume.pdf", 40),
  };
  if (kind !== "several") return [main];
  return [
    main,
    {
      id: "profile-2",
      name: "Full Stack Developer",
      headline: "Full stack developer working with Node.js, React and PostgreSQL",
      resume: resume("Test_Candidate_Full_Stack.pdf", 12),
    },
  ];
}

interface TestSiteState {
  settings: TestSettings;
  activeCaseId: string | null;
  applications: Record<string, Application>;
  savedJobs: string[];
  resumes: StoredResume[];
  profiles: SiteProfile[];
  submissions: Submission[];
  changeSettings: (change: Partial<TestSettings>) => void;
  startCase: (caseId: string, change: Partial<TestSettings>) => void;
  setApplication: (jobId: string, application: Application) => void;
  toggleSaved: (jobId: string) => void;
  addResume: (resume: StoredResume) => void;
  changeProfile: (id: string, change: Partial<SiteProfile>) => void;
  addSubmission: (submission: Submission) => void;
  undoSubmission: (submission: Submission) => void;
  /** Puts a new profile resume on every application that can still be undone. */
  replaceUnsentResume: (resume: { id: string; name: string }) => void;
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
      profiles: seedProfiles(DEFAULT_SETTINGS.profiles),
      submissions: [],
      changeSettings: (change) =>
        set((state) => ({
          settings: { ...state.settings, ...change },
          resumes: change.savedResumes ? seedResumes(change.savedResumes) : state.resumes,
          profiles: change.profiles ? seedProfiles(change.profiles) : state.profiles,
        })),
      startCase: (caseId, change) =>
        set(() => {
          const settings = { ...DEFAULT_SETTINGS, ...change };
          return {
            settings,
            applications: {},
            activeCaseId: caseId,
            resumes: seedResumes(settings.savedResumes),
            profiles: seedProfiles(settings.profiles),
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
      changeProfile: (id, change) =>
        set((state) => ({
          profiles: state.profiles.map((profile) =>
            profile.id === id ? { ...profile, ...change } : profile,
          ),
        })),
      addSubmission: (submission) =>
        set((state) => ({ submissions: [submission, ...state.submissions] })),
      undoSubmission: ({ id, jobId }) =>
        set((state) => ({
          submissions: state.submissions.filter((submission) => submission.id !== id),
          applications: { ...state.applications, [jobId]: {} },
        })),
      replaceUnsentResume: ({ id, name }) =>
        set((state) => ({
          submissions: state.submissions.map((submission) =>
            (submission.undoUntil ?? 0) > Date.now()
              ? { ...submission, resumeId: id, resumeName: name }
              : submission,
          ),
        })),
      resetAll: () => {
        void clearFiles();
        set({
          settings: DEFAULT_SETTINGS,
          activeCaseId: null,
          applications: {},
          savedJobs: [],
          resumes: seedResumes(DEFAULT_SETTINGS.savedResumes),
          profiles: seedProfiles(DEFAULT_SETTINGS.profiles),
          submissions: [],
        });
      },
    }),
    {
      name: "reskit-test-site",
      storage: createJSONStorage(() => siteStorage),
      // Settings added later fall back to their default instead of being missing.
      merge: (saved, current) => {
        const stored = (saved ?? {}) as Partial<TestSiteState>;
        return { ...current, ...stored, settings: { ...current.settings, ...stored.settings } };
      },
    },
  ),
);

// Keep every open tab on the same settings, applications and resumes.
window.addEventListener("storage", (event) => {
  if (event.key === "reskit-test-site") void useTestSite.persist.rehydrate();
});
