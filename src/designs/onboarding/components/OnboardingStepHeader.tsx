import { AiConstellation } from "../../../design-system/illustrations/AiConstellation";
import "./OnboardingStepHeader.css";

type OnboardingStepHeaderProps = {
  step: number;
  total?: number;
  title: string;
  description: string;
};

export function OnboardingStepHeader({ step, total = 5, title, description }: OnboardingStepHeaderProps) {
  return (
    <header className="ob-step-header" data-design-id="onboarding-step-header" data-design-name="Onboarding step banner" data-design-tokens="--surface-green-soft --primary-300">
      <div className="ob-step-header-copy">
        <p className="ob-step-header-label" data-design-id="header-step-label" data-design-tokens="--success-100">
          STEP {String(step).padStart(2, "0")} OF {String(total).padStart(2, "0")}
        </p>
        <h1 data-design-id="header-title" data-design-tokens="--primary">{title}</h1>
        <p className="ob-step-header-description" data-design-id="header-description" data-design-tokens="--text-secondary">{description}</p>
      </div>
      <AiConstellation className="ob-step-header-pattern" data-design-id="header-constellation" data-design-name="AI constellation" data-design-tokens="--success-200 --primary-200 --primary-300" />
    </header>
  );
}
