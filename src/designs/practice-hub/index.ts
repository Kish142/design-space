import { createElement } from "react";
import type { DesignModule } from "../types";
import type { HomeCase } from "./data/home-state";
import type { PlanCase } from "./data/schedule";
import { MyPlanPage } from "./pages/MyPlanPage";
import { PracticeHomePage } from "./pages/PracticeHomePage";

const home = (id: string, title: string, page: HomeCase | "ready") => ({ id, title, component: () => createElement(PracticeHomePage, { page }) });
const plan = (id: string, title: string, page: PlanCase) => ({ id, title, component: () => createElement(MyPlanPage, { page }) });

/** Practice Hub is the new name of Interview Hub. Each case is its own page. Skills and Mock interviews follow once they are agreed. */
export const practiceHub: DesignModule = {
  id: "practice-hub",
  title: "Practice Hub",
  pages: [
    home("home-new-user", "Home: new user", "new"),
    home("home-plan-ready", "Home: new user with a plan", "ready"),
    home("home-no-interview", "Home: no interview yet", "none"),
    home("home-interview-soon", "Home: interview in 4 days", "soon"),
    home("home-interview-today", "Home: interview today", "today"),
    home("home-after-interview", "Home: after the interview", "after"),
    plan("plan-first-questions", "Practice plan: first questions", "new"),
    plan("plan-ready", "Practice plan: the plan is ready", "ready"),
    plan("plan-no-interview", "Practice plan: no interview yet", "none"),
    plan("plan-interview-found", "Practice plan: a new interview is found", "found"),
    plan("plan-interview-soon", "Practice plan: interview in 4 days", "soon"),
    plan("plan-interview-today", "Practice plan: interview today", "today"),
    plan("plan-after-interview", "Practice plan: after the interview", "after"),
  ],
};
