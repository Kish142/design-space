import { createElement } from "react";
import type { DesignModule } from "../types";
import { InterviewHubPage } from "./pages/InterviewHubPage";
import { hubAssessments } from "./hub-data";

const ActiveUser = () => createElement(InterviewHubPage, { assessments: hubAssessments });
const NewUser = () => createElement(InterviewHubPage, { assessments: [] });

export const interviewHub: DesignModule = {
  id: "interview-hub",
  title: "Interview Hub",
  pages: [{
    id: "overview",
    title: "Hub Home",
    defaultVariant: "a",
    variants: [
      { id: "a", title: "Design A · Practice in progress", component: ActiveUser },
      { id: "new", title: "Design A · New user", component: NewUser },
    ],
  }],
};
