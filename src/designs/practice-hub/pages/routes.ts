import type { HomeCase } from "../data/home-state";

const pages = (tab: string): Record<HomeCase, string> => ({
  new: `/designs/practice-hub/${tab}-new-user`,
  none: `/designs/practice-hub/${tab}-no-interview`,
  soon: `/designs/practice-hub/${tab}-interview-soon`,
  today: `/designs/practice-hub/${tab}-interview-today`,
  after: `/designs/practice-hub/${tab}-after-interview`,
});

export const homeRoutes = { ...pages("home"), ready: "/designs/practice-hub/home-plan-ready" };
export const planRoutes = { ...pages("plan"), new: "/designs/practice-hub/plan-first-questions", ready: "/designs/practice-hub/plan-ready", found: "/designs/practice-hub/plan-interview-found" };
