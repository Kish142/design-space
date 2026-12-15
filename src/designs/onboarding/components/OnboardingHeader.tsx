import type { ReactNode } from "react";
export function OnboardingHeader({ title, subtitle, description }: { title: string; subtitle?: string; description: ReactNode }) {
  return (
    <header className="ob-header" data-design-id="onboarding-header" data-design-name="Page header">
      <div className="ob-accent" data-design-id="header-accent" data-design-tokens="--primary --primary-200" />
      <div><h1 data-design-id="header-title" data-design-tokens="--primary">{title}</h1>
        {subtitle && <h2 data-design-id="header-subtitle" data-design-tokens="--text-primary">{subtitle}</h2>}
        <p data-design-id="header-description" data-design-tokens="--text-secondary">{description}</p>
      </div>
    </header>
  );
}
