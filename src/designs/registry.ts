import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import { myProfile } from "./my-profile";
import { resumeStudio } from "./resume-studio";
import { jobApplications } from "./job-applications";
import { browserExtension } from "./browser-extension";
import { interviewHub } from "./interview-hub";
import { askAi } from "./ask-ai";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  myProfile,
  askAi,
  interviewHub,
  resumeStudio,
  jobApplications,
  browserExtension,
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
