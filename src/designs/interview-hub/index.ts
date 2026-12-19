import { createElement } from "react";
import type { DesignModule } from "../types";
import { InterviewHubHomePage } from "./pages/InterviewHubHomePage";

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
  ],
};
