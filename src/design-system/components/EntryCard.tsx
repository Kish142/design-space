import { SurfaceCard } from "./SurfaceCard";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import { InitialsAvatar } from "./InitialsAvatar";
import "./components.css";

export function EntryCard({ title, name, metadata, children, onEdit, onDelete }: { title: string; name: string; metadata: ReactNode; children?: ReactNode; onEdit: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return <SurfaceCard className="rk-entry-card" data-design-id="entry-card">
    <div className="rk-entry-grid">
      <InitialsAvatar name={name} />
      <div className="rk-entry-heading"><h3>{title}</h3><p>{name}</p></div>
      <div className="rk-entry-actions">
        <button type="button" aria-label={"Edit " + title} title="Edit" onClick={onEdit} data-design-id="entry-edit"><Pencil size={16} /></button>
        <button type="button" aria-label={"Delete " + title} title="Delete" className="rk-entry-delete" onClick={onDelete} data-design-id="entry-delete"><Trash2 size={16} /></button>
      </div>
      <div className="rk-entry-meta">{metadata}</div>
      {children && <button type="button" className="rk-entry-toggle" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(value => !value)} data-design-id="entry-details-toggle">{open ? "Hide details" : "View details"}<ChevronDown size={14} className={open ? "rk-chevron-open" : ""} /></button>}
    </div>
    {children && <div id={detailsId} className="rk-entry-collapse" inert={!open} data-open={open}><div><div className="rk-entry-details">{children}</div></div></div>}
  </SurfaceCard>;
}
