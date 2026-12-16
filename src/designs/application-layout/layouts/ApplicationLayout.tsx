import type { ReactNode } from "react";
import { ApplicationHeader } from "../components/ApplicationHeader";
import { ApplicationSidebar } from "../components/ApplicationSidebar";
import "./application-layout.css";

export function ApplicationLayout({ activeItem = "my-profile", children }: { activeItem?: string; children?: ReactNode }) {
  return (
    <div className="app-shell" data-design-id="app-shell" data-design-name="Application layout" data-design-tokens="--primary --surface-page">
      <ApplicationSidebar activeItem={activeItem} />
      <div className="app-shell-main">
        <ApplicationHeader />
        <main className="app-shell-content" aria-label="Page content" data-design-id="app-content" data-design-name="Application content area" data-design-tokens="--surface-page">
          {children}
        </main>
      </div>
    </div>
  );
}
