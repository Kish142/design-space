import { useEffect, useRef, useState } from "react";
import { Check, ListFilter, Search, Star } from "lucide-react";
import { kindLabel, matchedTo, openAction, stageLabel } from "../mail-data";
import type { Conversation, Kind, Outcome } from "../mail.types";

type Tab = "all" | "unread" | "todo" | "starred";
type Props = { items: Conversation[]; outcomes: Record<string, Outcome>; unread: string[]; starred: string[]; selected: string; onSelect: (id: string) => void; onStar: (id: string) => void };

export function InboxList({ items, outcomes, unread, starred, selected, onSelect, onStar }: Props) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [kind, setKind] = useState<Kind | null>(null);
  /* An email just opened from Unread stays in place until the view changes. */
  const [justRead, setJustRead] = useState("");
  const [menu, setMenu] = useState(false);
  const filter = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const outside = (e: PointerEvent) => { if (!filter.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [menu]);

  const inTab: Record<Tab, (i: Conversation) => boolean> = {
    all: () => true, unread: i => unread.includes(i.id), todo: i => !!openAction(i, outcomes[i.id]), starred: i => starred.includes(i.id),
  };
  const q = query.trim().toLowerCase();
  const shown = items.filter(i => (inTab[tab](i) || (tab === "unread" && i.id === justRead)) && (!kind || i.kind === kind) && (!q || `${i.company} ${i.role} ${i.sender} ${i.subject}`.toLowerCase().includes(q)));
  const days = [...new Set(shown.map(i => i.day))];
  const tabs: { id: Tab; label: string }[] = [{ id: "all", label: "All" }, { id: "todo", label: "To do" }, { id: "unread", label: "Unread" }, { id: "starred", label: "Starred" }];

  return (
    <section className="ci-list" aria-label="Job emails">
      <div className="ci-list-top">
        <div className="ci-search-row">
          <label className="ci-search"><Search size={16} aria-hidden="true" /><input type="search" aria-label="Search job emails" placeholder="Search emails" value={query} onChange={e => setQuery(e.target.value)} /></label>
          <div className="ml-menu ci-filter" ref={filter} onKeyDown={e => { if (e.key === "Escape") setMenu(false); }}>
            <button type="button" className="ci-square" aria-label={kind ? `Filter: ${kindLabel[kind]}` : "Filter by type"} aria-expanded={menu} data-on={!!kind || undefined} onClick={() => setMenu(!menu)}><ListFilter size={17} /></button>
            {menu && <ul aria-label="Email type"><li><button type="button" aria-pressed={!kind} onClick={() => { setKind(null); setMenu(false); }}>Every type{!kind && <Check size={15} />}</button></li>{[...new Set(items.map(i => i.kind))].map(k => <li key={k}><button type="button" data-kind={k} aria-pressed={kind === k} onClick={() => { setKind(k); setMenu(false); }}><i aria-hidden="true" />{kindLabel[k]}{kind === k && <Check size={15} />}</button></li>)}</ul>}
          </div>
        </div>
        <div className="ci-tabs" role="group" aria-label="Show">{tabs.map(t => { const count = items.filter(inTab[t.id]).length; return <button type="button" key={t.id} aria-pressed={tab === t.id} aria-label={`${t.label}, ${count}`} onClick={() => { setTab(t.id); setJustRead(""); }}>{t.id === "starred" ? <Star size={14} aria-hidden="true" /> : t.label}<b data-todo={t.id === "todo" || undefined}>{count}</b></button>; })}</div>
      </div>
      <div className="ml-scroll ci-rows">
        {!shown.length && <div className="ci-empty"><strong>{q ? `Nothing matches “${query}”` : tab === "todo" ? "Nothing needs you right now" : "No emails here"}</strong><button type="button" className="ml-link" onClick={() => { setQuery(""); setTab("all"); setKind(null); }}>Show all emails</button></div>}
        {days.map(day => (
          <section key={day}>
            <h3>{day}</h3>
            <ul>{shown.filter(i => i.day === day).map(item => {
              const outcome = outcomes[item.id];
              const action = openAction(item, outcome);
              const star = starred.includes(item.id);
              const done = outcome?.sent ? "Replied" : outcome?.settled === "Saved" ? "Saved" : outcome?.settled === "Dismissed" ? "Dismissed" : outcome?.stage ? `Now ${stageLabel[outcome.stage]}` : item.move ? "Updated" : null;
              return (
                <li key={item.id} className="ci-row" data-kind={item.kind} data-unread={unread.includes(item.id) || undefined} data-current={selected === item.id || undefined}>
                  <button type="button" className="ci-row-open" aria-current={selected === item.id || undefined} onClick={() => { setJustRead(item.id); onSelect(item.id); }}>
                    <span className="ci-tile" aria-hidden="true">{item.initials}</span>
                    <span className="ci-row-main">
                      <span className="ci-row-top"><strong>{item.company}</strong><time>{item.day === "Yesterday" ? "Wed" : item.time}</time></span>
                      <span className="ci-row-role">{matchedTo(item, outcome)?.role ?? item.role}</span>
                      <span className="ci-row-foot"><span className="ci-chip">{kindLabel[item.kind]}</span>{action ? <span className="ci-todo">{action}</span> : done && <span className="ci-done"><Check size={13} aria-hidden="true" />{done}</span>}</span>
                    </span>
                  </button>
                  <button type="button" className="ci-star" aria-label={`${star ? "Remove star from" : "Star"} ${item.company}`} aria-pressed={star} onClick={() => onStar(item.id)}><Star size={16} /></button>
                </li>
              );
            })}</ul>
          </section>
        ))}
      </div>
    </section>
  );
}
