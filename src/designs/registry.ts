import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import { myProfile } from "./my-profile";
import { resumeStudio } from "./resume-studio";
import { jobApplications } from "./job-applications";
import { browserExtension } from "./browser-extension";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  myProfile,
  { id: "ask-ai", title: "Ask AI", pages: [] },
  resumeStudio,
  jobApplications,
  browserExtension,
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
