import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import { myProfile } from "./my-profile";
import { askAI } from "./ask-ai";
import { resumeStudio } from "./resume-studio";
import { jobApplications } from "./job-applications";
import { browserExtension } from "./browser-extension";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  myProfile,
  askAI,
  resumeStudio,
  jobApplications,
  browserExtension,
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
