import type { ReactNode } from "react";
import { OnboardingSidebar } from "../components/OnboardingSidebar";
import "./onboarding.css";

export function OnboardingLayout({ children, active = 0, completed = 0 }: { children: ReactNode; active?: number; completed?: number }) {
  return <div className="ob-layout"><OnboardingSidebar active={active} completed={completed} /><main className="ob-content">{children}</main></div>;
}
