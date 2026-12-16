import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import { myProfile } from "./my-profile";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  myProfile,
  { id: "ask-ai", title: "Ask AI", pages: [] },
  { id: "resume-studio", title: "Resume Studio", pages: [] },
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
