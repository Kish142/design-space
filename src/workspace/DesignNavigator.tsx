import { NavLink, useSearchParams } from "react-router";
import { refinedOnboardingVariantId } from "../designs/onboarding/OnboardingVariant";
import {
  AtSign, BriefcaseBusiness, ChevronDown, CircleCheck, Compass, File, Hand,
  IdCard, LayoutDashboard, PanelsTopLeft, Sparkles, UserRound,
} from "lucide-react";
import { modules, designPath } from "../designs/registry";

const pageIcons: Record<string, typeof File> = {
  welcome: Hand,
  "personal-information": UserRound,
  "career-setup": Sparkles,
  "professional-background": BriefcaseBusiness,
  "career-preferences": Compass,
  completion: CircleCheck,
  shell: PanelsTopLeft,
  overview: IdCard,
  builder: File,
  "career-inbox/overview": AtSign,
  "job-applications/overview": BriefcaseBusiness,
};

export function DesignNavigator({ onNavigate }: { onNavigate: () => void }) {
  const [params] = useSearchParams();
  return (
    <nav className="ds-nav" aria-label="Design modules">
      <h2><LayoutDashboard size={16} aria-hidden="true" />Screens</h2>
      {modules.map((module) => (
        <details key={module.id} open={module.pages.length > 0}>
          <summary>{module.title}<ChevronDown size={14} aria-hidden="true" /></summary>
          {module.pages.length ? module.pages.map((page) => {
            const Icon = pageIcons[`${module.id}/${page.id}`] ?? pageIcons[page.id] ?? File;
            const count = page.variants?.length ?? 0;
            return (
              <NavLink key={page.id} to={designPath(module.id, page.id) + (module.id === "onboarding" && params.get("variant") === refinedOnboardingVariantId ? `?variant=${refinedOnboardingVariantId}` : "")} onClick={onNavigate}>
                <Icon size={16} aria-hidden="true" />
                <span>{page.title}</span>
                {count > 1 && <small aria-label={count + " variants"} title={count + " variants"}>{count}</small>}
                {!page.component && !count && <small>Planned</small>}
              </NavLink>
            );
          }) : <p>No pages yet</p>}
        </details>
      ))}
    </nav>
  );
}
