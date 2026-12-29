import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { stageLabel, stageOrder } from "../mail-data";
import type { Stage } from "../mail.types";

/** Corrects the status when an email was read wrongly. */
export function StageMenu({ current, onPick }: { current: Stage; onPick: (stage: Stage) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div className="ml-menu" ref={root} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <button type="button" className="ci-text-button" aria-expanded={open} onClick={() => setOpen(!open)}>Change</button>
      {open && <ul aria-label="Set status">{stageOrder.map(s => <li key={s}><button type="button" data-stage={s} aria-pressed={s === current} onClick={() => { onPick(s); setOpen(false); }}><i aria-hidden="true" />{stageLabel[s]}{s === current && <Check size={15} aria-hidden="true" />}</button></li>)}</ul>}
    </div>
  );
}
