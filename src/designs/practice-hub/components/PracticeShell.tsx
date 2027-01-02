import type { ReactNode } from "react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";

const tabs = ["Home", "Practice plan", "Skills", "Mock interviews"];

/** The Practice Hub frame: application sidebar, page title and the four tabs. */
export function PracticeShell({ tab, onTab, overlay, children }: { tab: string; onTab: (tab: string) => void; /** Stays in place while the page scrolls, such as the page chat. */ overlay?: ReactNode; children: ReactNode }) {
  return (
    <ApplicationLayout activeItem="interview-hub" overlay={overlay}>
      <div className="phh-page" data-design-id="phh-page" data-design-name="Practice Hub" data-design-tokens="--surface-page">
        <div className="phh">
          <header className="phh-header" data-design-id="phh-header" data-design-name="Title and tabs" data-design-tokens="--text-primary --primary">
            <div className="phh-title-row"><h1>Practice Hub</h1></div>
            <nav aria-label="Practice Hub">
              {tabs.map(name => (
                <button key={name} type="button" className={name === tab ? "phh-is-on" : undefined} aria-current={name === tab ? "page" : undefined} onClick={() => { if (name !== tab) onTab(name); }}>{name}</button>
              ))}
            </nav>
          </header>
          {children}
        </div>
      </div>
    </ApplicationLayout>
  );
}
