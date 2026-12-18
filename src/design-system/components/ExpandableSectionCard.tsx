import { useId } from "react";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { SurfaceCard } from "./SurfaceCard";
export function ExpandableSectionCard({title,description,icon,count,open,onToggle,children}:{title:string;description:string;icon:ReactNode;count:number;open:boolean;onToggle:()=>void;children:ReactNode}) {
  const id=useId();
  return <SurfaceCard className="rk-section-card" data-design-id="expandable-section-card">
    <h3><button type="button" className="rk-section-trigger" aria-expanded={open} aria-controls={id} onClick={onToggle}>
      {icon}<span className="rk-section-identity"><strong>{title}</strong><small>{description}</small></span><span className="rk-section-count">{count} added</span><ChevronDown size={16} className={open?"rk-chevron-open":""}/>
    </button></h3>
    <div id={id} hidden={!open} className="rk-section-content">{children}</div>
  </SurfaceCard>;
}
