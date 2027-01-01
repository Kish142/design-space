import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ApplicationHeader } from "../components/ApplicationHeader";
import { ApplicationSidebar } from "../components/ApplicationSidebar";
import "./application-layout.css";

const sidebarPreferenceKey = "reskit.sidebar.pinned";

function readSidebarPreference() {
  try {
    return window.localStorage.getItem(sidebarPreferenceKey) !== "false";
  } catch {
    return true;
  }
}

export function ApplicationLayout({ activeItem = "my-profile", children, overlay, designVariant }: { activeItem?: string; children?: ReactNode; /** Stays in place while the page scrolls, such as the page chat. */ overlay?: ReactNode; designVariant?:"a"|"b"|"c" }) {
  const [sidebarPinned, setSidebarPinned] = useState(readSidebarPreference);
  useEffect(() => {
    try {
      window.localStorage.setItem(sidebarPreferenceKey, String(sidebarPinned));
    } catch {
      // The layout still works if storage is blocked.
    }
  }, [sidebarPinned]);

  return (
    <div className="app-shell" data-sidebar-pinned={sidebarPinned} data-profile-variant={designVariant} data-design-id="app-shell" data-design-name="Application layout" data-design-tokens="--primary --surface-page">
      <ApplicationSidebar activeItem={activeItem} pinned={sidebarPinned} onPinnedChange={setSidebarPinned} />
      <div className="app-shell-main">
        <ApplicationHeader />
        <main className="app-shell-content" aria-label="Page content" data-design-id="app-content" data-design-name="Application content area" data-design-tokens="--surface-page">
          {children}
        </main>
        {overlay}
      </div>
    </div>
  );
}
