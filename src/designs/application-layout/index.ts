import type { DesignModule } from "../types";
import { ApplicationShellPage } from "./pages/ApplicationShellPage";

export const applicationLayout: DesignModule = {
  id: "application-layout",
  title: "Application Layout",
  pages: [
    { id: "shell", title: "Application Shell", component: ApplicationShellPage },
  ],
};
