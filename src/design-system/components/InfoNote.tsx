import type { ReactNode } from "react";
import { Info } from "lucide-react";
import "./components.css";

export function InfoNote({ children, tone = "neutral", designId }: { children: ReactNode; tone?: "neutral" | "info"; designId?: string }) {
  return <div className={"rk-note rk-note-" + tone} data-design-id={designId} data-design-tokens={tone === "neutral" ? "--surface-input --text-secondary" : "--info-300 --info-100"}><Info size={14} aria-hidden="true" /><span>{children}</span></div>;
}
