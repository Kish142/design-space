import { createContext, useContext } from "react";
import type { ComponentType } from "react";
import "./layouts/onboarding-refined.css";

const RefinedOnboardingContext = createContext(false);
export const refinedOnboardingVariantId = "refined";

export function useRefinedOnboarding() {
  return useContext(RefinedOnboardingContext);
}

export function useOnboardingPath() {
  const refined = useRefinedOnboarding();
  return (path: string) => refined ? `${path}?variant=${refinedOnboardingVariantId}` : path;
}

export function withRefinedOnboarding(Page: ComponentType) {
  return function RefinedOnboardingPage() {
    return (
      <RefinedOnboardingContext.Provider value={true}>
        <div className="ob-refined" data-profile-variant="c">
          <Page />
        </div>
      </RefinedOnboardingContext.Provider>
    );
  };
}
