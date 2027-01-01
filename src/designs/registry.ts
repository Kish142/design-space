import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import { myProfile } from "./my-profile";
import { askAI } from "./ask-ai";
import { askResKit } from "./ask-reskit";
import { resumeStudio } from "./resume-studio";
import { jobApplications } from "./job-applications";
import { browserExtension } from "./browser-extension";
import { practiceHub } from "./practice-hub";
import { interviewHub } from "./interview-hub";
import { notifications } from "./notifications";
import { emailSync } from "./email-sync";
import { careerInbox } from "./career-inbox";
import { pageAI } from "./page-ai";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  notifications,
  myProfile,
  askAI,
  askResKit,
  resumeStudio,
  jobApplications,
  practiceHub,
  interviewHub,
  browserExtension,
  emailSync,
  careerInbox,
  pageAI,
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
