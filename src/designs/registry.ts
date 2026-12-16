import { onboarding } from "./onboarding";
import { applicationLayout } from "./application-layout";
import type { DesignModule } from "./types";

export const modules: DesignModule[] = [
  onboarding,
  applicationLayout,
  { id: "my-profile", title: "My Profile", pages: [] },
  { id: "ask-ai", title: "Ask AI", pages: [] },
  { id: "resume-studio", title: "Resume Studio", pages: [] },
];

export const designPath = (moduleId: string, pageId: string) =>
  `/designs/${moduleId}/${pageId}`;
