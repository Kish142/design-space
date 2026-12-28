import { useState } from "react";
import type { ReactNode } from "react";
import { AuroraToast } from "../../../design-system/components/AuroraToast";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import "../pages/interview-hub.css";
import "./fresh/fresh.css";

export type Preview = (title: string, description?: string) => void;

export function HubShell({ children }: { children: (preview: Preview) => ReactNode }) {
  const [notice, setNotice] = useState<{ id: number; title: string; description: string }>();
  const preview: Preview = (title, description = "This screen is not designed yet.") => setNotice(current => ({ id: (current?.id ?? 0) + 1, title, description }));
  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="ih-page ihf-page" data-design-id="ih-page" data-design-name="Interview Hub" data-design-tokens="--surface-page">{children(preview)}</div>
      {notice && <div className="ih-toast"><AuroraToast key={notice.id} tone="info" label="Preview" title={notice.title} description={notice.description} duration={4000} onClose={() => setNotice(undefined)} /></div>}
    </ApplicationLayout>
  );
}
