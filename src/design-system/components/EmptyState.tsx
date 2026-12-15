import type { ReactNode } from "react";
import { EmptyStateIllustration } from "../illustrations/EmptyStateIllustration";
import "./components.css";

export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <section className="rk-empty" data-design-id="empty-state">
    <EmptyStateIllustration data-design-id="empty-state-illustration" />
    <h3>{title}</h3><p>{description}</p>
    {children && <div className="rk-empty-actions">{children}</div>}
  </section>;
}
