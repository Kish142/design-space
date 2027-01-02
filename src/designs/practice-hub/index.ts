import { createElement } from "react";
import type { DesignModule } from "../types";
import type { HomeCase } from "./data/home-state";
import type { PlanCase } from "./data/schedule";
import { MyPlanPage } from "./pages/MyPlanPage";
import { PracticeHomePage } from "./pages/PracticeHomePage";
import { SkillsPage } from "./pages/SkillsPage";
import type { SkillsView } from "./pages/SkillsPage";

const home = (id: string, title: string, page: HomeCase | "ready") => ({ id, title, component: () => createElement(PracticeHomePage, { page }) });
const plan = (id: string, title: string, page: PlanCase) => ({ id, title, component: () => createElement(MyPlanPage, { page }) });
const skills = (id: string, title: string, page: HomeCase, start?: SkillsView) => ({ id, title, component: () => createElement(SkillsPage, { page, start }) });

/** Practice Hub is the new name of Interview Hub. Each case is its own page. Mock interviews follows once it is agreed. */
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
    skills("skills-new-user", "Skills: new user", "new"),
    skills("skills-no-interview", "Skills: no interview yet", "none"),
    skills("skills-interview-soon", "Skills: interview in 4 days", "soon"),
    skills("skills-interview-today", "Skills: interview today", "today"),
    skills("skills-after-interview", "Skills: after the interview", "after"),
    skills("skills-one-skill", "Skills: one skill", "none", "skill"),
    skills("skills-examples-empty", "My examples: new user", "new", "examples"),
    skills("skills-examples", "My examples", "none", "examples"),
  ],
};
