import type { DesignModule } from "../types";
import { JobApplicationsGlowCountPage, JobApplicationsGlowPage, JobApplicationsPage } from "./pages/JobApplicationsPage";

export const jobApplications: DesignModule = {
  id: "job-applications",
  title: "Job Applications",
  pages: [{
    id: "overview",
    title: "Job Applications",
    defaultVariant: "a",
    variants: [
      { id: "a", title: "Design A · Current", component: JobApplicationsPage },
      { id: "b", title: "Design B · Soft glow cards", component: JobApplicationsGlowPage },
      { id: "c", title: "Design C · Soft glow with counts", component: JobApplicationsGlowCountPage },
    ],
  }],
};
