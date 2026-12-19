import type { DesignModule } from "../types";
import { ApplicationShellPage } from "./pages/ApplicationShellPage";
import { AppLoaderPage } from "./pages/AppLoaderPage";

export const applicationLayout: DesignModule = {
  id: "application-layout",
  title: "Application Layout",
  pages: [
    { id: "shell", title: "Application Shell", component: ApplicationShellPage },
    { id: "app-loader", title: "App Loader", component: AppLoaderPage },
  ],
};
