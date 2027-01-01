import { createElement } from "react";
import type { DesignModule } from "../types";
import type { HomeCase } from "./data/home-state";
import { PracticeHomePage } from "./pages/PracticeHomePage";

const home = (id: string, title: string, page: HomeCase) => ({ id, title, component: () => createElement(PracticeHomePage, { page }) });

/** Practice Hub is the new name of Interview Hub. Each Home case is its own page. My plan, Skills and Mock interviews follow once they are agreed. */
export const practiceHub: DesignModule = {
  id: "practice-hub",
  title: "Practice Hub",
  pages: [
    home("home-new-user", "Home: new user", "new"),
    home("home-no-interview", "Home: no interview yet", "none"),
    home("home-interview-soon", "Home: interview in 4 days", "soon"),
    home("home-interview-today", "Home: interview today", "today"),
    home("home-after-interview", "Home: after the interview", "after"),
  ],
};
