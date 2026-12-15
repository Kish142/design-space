import { Check } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import logo from "../../../assets/logos/reskit.svg";

const steps = ["Welcome", "Personal Information", "Career Setup", "Professional Background", "Career Preferences", "Role Profiles"];

export function OnboardingSidebar({ active = 0, completed = 0 }: { active?: number; completed?: number }) {
  return (
    <aside className="ob-sidebar" data-design-id="onboarding-sidebar" data-design-name="Onboarding sidebar" data-design-tokens="--primary --primary-100 --text-inverse">
      <img className="ob-logo" src={logo} alt="ResKit" data-design-id="reskit-logo" />
      <ol className="ob-steps" aria-label="Onboarding steps">
        {steps.map((step, index) => (
          <li key={step} className={index === active ? "ob-step active" : "ob-step"} aria-current={index === active ? "step" : undefined} data-design-id={`onboarding-step-${index}`} data-design-name={step}>
            <span className="ob-step-number">{index === 0 ? <AiIcon size={17} /> : index <= completed ? <Check size={15} /> : index}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <div className="ob-progress" data-design-id="profile-progress" data-design-name="Profile setup progress" data-design-tokens="--success-200 --primary-200">
        <div className="ob-progress-label"><span>Profile setup progress</span><strong>{completed * 20}%</strong></div>
        <div className="ob-track" role="progressbar" aria-label="Profile setup progress" aria-valuenow={completed * 20} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${completed * 20}%` }} /></div>
        <p>{completed} of 5 setup steps completed</p>
      </div>
    </aside>
  );
}
