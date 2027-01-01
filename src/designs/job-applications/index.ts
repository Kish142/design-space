import type { DesignModule } from "../types";
import { JobApplicationsChatPage } from "../page-ai/pages/JobApplicationsChat";
import { JobApplicationsAgendaPage, JobApplicationsCompactPage, JobApplicationsSkillPage, JobApplicationsInterviewPage, JobApplicationsFocusedPage, JobApplicationsGlowCountPage, JobApplicationsJourneyPage, JobApplicationsNextStepPage, JobApplicationsGlowPage, JobApplicationsPage } from "./pages/JobApplicationsPage";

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
      { id: "d", title: "Design D · Journey detail", component: JobApplicationsJourneyPage },
      { id: "e", title: "Design E · Next step first", component: JobApplicationsNextStepPage },
      { id: "f", title: "Design F · Focused preparation & follow-up", component: JobApplicationsFocusedPage },
      { id: "g", title: "Design G · Interview-focused detail", component: JobApplicationsInterviewPage },
      { id: "h", title: "Design H · Skill-aware preparation", component: JobApplicationsSkillPage },
      { id: "i", title: "Design I · Compact insights & preparation", component: JobApplicationsCompactPage },
      { id: "j", title: "Design J · Expandable reminders & next action", component: JobApplicationsAgendaPage },
      { id: "k", title: "Design K · AI chat", component: JobApplicationsChatPage },
    ],
  }],
};
