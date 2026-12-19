import { createElement } from "react";
import type { DesignModule } from "../types";
import { InterviewHubHomePage } from "./pages/InterviewHubHomePage";
import { PracticeSetupPage } from "./pages/PracticeSetupPage";
import { AssessmentSessionPage } from "./pages/AssessmentSessionPage";
import { AssessmentResultsPage } from "./pages/AssessmentResultsPage";
import { AssessmentsHistoryPage } from "./pages/AssessmentsHistoryPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { NotesPage } from "./pages/NotesPage";

const ReadinessFirst = () => createElement(InterviewHubHomePage, { variant: "a" });
const CoachFirst = () => createElement(InterviewHubHomePage, { variant: "b" });

export const interviewHub: DesignModule = {
  id: "interview-hub",
  title: "Interview Hub",
  pages: [
    {
      id: "overview",
      title: "Interview Hub Home",
      variants: [
        { id: "a", title: "Design A · Job-first readiness", component: ReadinessFirst },
        { id: "b", title: "Design B · Next-step coach", component: CoachFirst },
      ],
      defaultVariant: "a",
    },
    { id: "setup", title: "Practice Setup", component: PracticeSetupPage },
    { id: "session", title: "Assessment Session", component: AssessmentSessionPage },
    { id: "results", title: "Assessment Results", component: AssessmentResultsPage },
    { id: "assessments", title: "Assessment History", component: AssessmentsHistoryPage },
    { id: "analytics", title: "Analytics", component: AnalyticsPage },
    { id: "notes", title: "Notes", component: NotesPage },
  ],
};
