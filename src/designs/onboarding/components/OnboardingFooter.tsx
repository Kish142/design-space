import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useOnboardingPath } from "../OnboardingVariant";

export function OnboardingFooter({ backTo, nextLabel = "Continue" }: { backTo: string; nextLabel?: string }) {
  const pagePath = useOnboardingPath();
  return (
    <footer className="ob-form-footer" data-design-id="onboarding-footer">
      <Link className="ob-form-back" to={pagePath(backTo)} data-design-id="back-button" data-design-tokens="--primary --border-strong --surface-card"><ArrowLeft size={18} /> Back</Link>
      <button className="ob-form-next" type="submit" data-design-id="continue-button" data-design-tokens="--primary --text-inverse">{nextLabel}<ArrowRight size={18} /></button>
    </footer>
  );
}
