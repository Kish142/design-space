import type { ReactNode } from "react";
import "./components.css";

export function Tabs({ id, items, value, onChange }: { id: string; items: readonly { id: string; label: string; icon?: ReactNode }[]; value: string; onChange: (value: string) => void }) {
  return <div className="rk-tabs" role="tablist" aria-label="Profile sections">
    {items.map((item, index) => <button key={item.id} id={id + "-tab-" + item.id} type="button" role="tab" aria-selected={value === item.id} aria-controls={id + "-panel"} tabIndex={value === item.id ? 0 : -1} className="rk-tab" data-design-id={id + "-tab-" + item.id} onClick={() => onChange(item.id)} onKeyDown={event => {
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % items.length;
      else if (event.key === "ArrowLeft") next = (index + items.length - 1) % items.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = items.length - 1;
      else return;
      event.preventDefault(); onChange(items[next].id); document.getElementById(id + "-tab-" + items[next].id)?.focus();
    }}>{item.icon}{item.label}</button>)}
  </div>;
}
