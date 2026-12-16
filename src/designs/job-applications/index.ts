import type { DesignModule } from "../types";
import { JobApplicationsPage } from "./pages/JobApplicationsPage";

export const jobApplications: DesignModule = {
  id: "job-applications",
  title: "Job Applications",
  pages: [{ id: "overview", title: "Job Applications", component: JobApplicationsPage }],
};
