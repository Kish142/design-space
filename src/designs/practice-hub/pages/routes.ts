import { useNavigate } from "react-router";
import type { NavigateOptions } from "react-router";
import type { HomeCase } from "../data/home-state";
import { homeCase } from "../data/schedule";
import type { PlanCase } from "../data/schedule";

const pages = (tab: string): Record<HomeCase, string> => ({
  new: `/designs/practice-hub/${tab}-new-user`,
  none: `/designs/practice-hub/${tab}-no-interview`,
  soon: `/designs/practice-hub/${tab}-interview-soon`,
  today: `/designs/practice-hub/${tab}-interview-today`,
  after: `/designs/practice-hub/${tab}-after-interview`,
});

export const homeRoutes = { ...pages("home"), ready: "/designs/practice-hub/home-plan-ready" };
export const skillRoutes = pages("skills");

export const planRoutes = { ...pages("plan"), new: "/designs/practice-hub/plan-first-questions", ready: "/designs/practice-hub/plan-ready", found: "/designs/practice-hub/plan-interview-found" };

/** The page behind a tab. Mock interviews is not designed yet. */
export function tabRoute(tab: string, page: PlanCase) {
  const home = homeCase(page);
  return tab === "Home" ? homeRoutes[home] : tab === "Practice plan" ? planRoutes[home] : tab === "Skills" ? skillRoutes[home] : undefined;
}

/** Goes to another Practice Hub page. A page with the AI chat leads to the next page with the AI chat. */
export function useHubNavigate(chat: boolean) {
  const navigate = useNavigate();
  return (to: string, options?: NavigateOptions) => navigate(chat ? `${to}?variant=b` : to, options);
}
