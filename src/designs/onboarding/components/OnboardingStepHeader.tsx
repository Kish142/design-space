import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { AiConstellation } from "../../../design-system/illustrations/AiConstellation";
import "./OnboardingStepHeader.css";

type OnboardingStepHeaderProps = {
  step: number;
  total?: number;
  finalStep?: boolean;
  illustration?: ReactNode;
  title: string;
  description: string;
  infoMessage?: ReactNode;
};

export function OnboardingStepHeader({ step, total = 4, title, description, finalStep, illustration, infoMessage }: OnboardingStepHeaderProps) {
  return (
    <header className="ob-step-header" data-design-id="onboarding-step-header" data-design-name="Onboarding step banner" data-design-tokens="--surface-green-soft --primary-300">
      <div className="ob-step-header-copy">
        <p className="ob-step-header-label" data-design-id="header-step-label" data-design-tokens="--success-100">
          STEP {String(step).padStart(2, "0")} {finalStep ? "· FINAL STEP" : "OF " + String(total).padStart(2, "0")}
        </p>
        <h1 data-design-id="header-title" data-design-tokens="--primary">{title}</h1>
        <p className="ob-step-header-description" data-design-id="header-description" data-design-tokens="--text-secondary">{description}</p>
        {infoMessage && <p className="ob-step-profile-note" data-design-id="profile-edit-note" data-design-tokens="--surface-warm-ivory --border-warm-ivory --text-warm-neutral"><Info size={14} aria-hidden="true" /><span>{infoMessage}</span></p>}
      </div>
      {illustration ?? <AiConstellation className="ob-step-header-pattern" data-design-id="header-constellation" data-design-name="AI constellation" data-design-tokens="--success-200 --primary-200 --primary-300" />}
    </header>
  );
}
