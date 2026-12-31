import { useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, ChevronRight, RefreshCw, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Suggestion } from "../ask-answers";
import { Art } from "./AskArt";
import type { ArtKind } from "./AskArt";
import "./ask-suggestions.css";

type SplitLayout = "list" | "lead" | "cards" | "pills";
/** Both Home sections in one. All but "tabs" use the drawn topics as tabs. */
export type MergedLook = "tabs" | "art" | "folder" | "open" | "side";
/** "only" drops the general topics. */
export type SuggestionLayout = SplitLayout | MergedLook | "only";
type Props = { layout: SplitLayout; items: Suggestion[]; icons: Record<string, LucideIcon>; onAsk: (question: string) => void };

/** The user's own next steps. Pressing one asks its full question. */
export function AskSuggestions({ layout, items, icons, onAsk }: Props) {
  const icon = (s: Suggestion, size: number) => { const Icon = icons[s.id] ?? Sparkles; return <Icon size={size} aria-hidden="true" />; };
  const [first, ...rest] = items;

  if (layout === "list") return <ul className="as-list">{items.map(s => <li key={s.id}>
    <button type="button" className="as-row" data-tone={s.tone} onClick={() => onAsk(s.question)}>
      <span className="as-icon">{icon(s, 18)}</span>
      <span className="as-text"><strong>{s.title}</strong><small>{s.about}</small></span>
      <span className="as-state">{s.state}</span><ChevronRight size={16} aria-hidden="true" />
    </button>
  </li>)}</ul>;

  if (layout === "pills") return <ul className="as-pills">{items.map(s => <li key={s.id}>
    <button type="button" data-tone={s.tone} onClick={() => onAsk(s.question)}>{icon(s, 16)}{s.short}</button>
  </li>)}</ul>;

  const card = (s: Suggestion) => <li key={s.id}>
    <button type="button" className="as-card" data-tone={s.tone} onClick={() => onAsk(s.question)}>
      <span className="as-state">{s.state}</span><strong>{s.title}</strong><small>{s.about}</small>
    </button>
  </li>;
  if (layout === "cards") return <ul className="as-cards">{items.map(card)}</ul>;

  return <div className="as-lead">
    <button type="button" className="as-first" data-tone={first.tone} onClick={() => onAsk(first.question)}>
      <span className="as-icon">{icon(first, 22)}</span>
      <span className="as-text"><span className="as-state">{first.state}</span><strong>{first.title}</strong><small>{first.about}</small></span>
      <span className="as-go">{first.action}<ArrowRight size={15} aria-hidden="true" /></span>
    </button>
    <ul className="as-cards">{rest.map(card)}</ul>
  </div>;
}

type Topic = { id: ArtKind; label: string; blurb: string; items: string[] };
type MergedProps = Omit<Props, "layout"> & { look: MergedLook; personal: string; topics: Topic[] };

/** One section: the user's own next steps first, general topics beside them. */
export function AskMerged({ look, personal, items, icons, topics, onAsk }: MergedProps) {
  const [open, setOpen] = useState("personal");
  const [page, setPage] = useState(0);
  /* The pictures carry the colour here, so the questions stay plain. */
  const quiet = look !== "tabs" && look !== "art";
  const topic = topics.find(t => t.id === open);
  const tabs = [{ id: "personal", label: personal, art: "career" as ArtKind }, ...topics.map(t => ({ id: t.id as string, label: t.label, art: t.id }))];
  const choose = (id: string) => { setOpen(id); setPage(0); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const row = look === "side" ? 3 : 0;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: row, ArrowUp: -row }[e.key] ?? 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex(t => t.id === open) + step + tabs.length) % tabs.length];
    choose(next.id);
    document.getElementById(`as-tab-${next.id}`)?.focus();
  };
  const questions = topic ? [0, 1, 2, 3].map(k => topic.items[(page * 4 + k) % topic.items.length]) : [];

  return <section className="as-merged" data-look={look} aria-label="Things to ask">
    <div className="as-tabs" role="tablist" aria-label="What would you like help with?" onKeyDown={onKey}>
      {tabs.map(t => <button key={t.id} id={`as-tab-${t.id}`} type="button" role="tab" aria-selected={t.id === open} aria-controls="as-panel" tabIndex={t.id === open ? 0 : -1} onClick={() => choose(t.id)}>
        {look !== "tabs" && <Art kind={t.art} className="as-art" />}{t.label}
      </button>)}
    </div>
    <div className="as-panel" id="as-panel" role="tabpanel" aria-labelledby={`as-tab-${open}`}>
      <ul>
        {topic ? questions.map(question => <li key={question}><button type="button" className="as-cell" onClick={() => onAsk(question)}><span className="as-question">{question}</span><ArrowRight size={16} aria-hidden="true" /></button></li>)
          : look === "open" ? items.map(s => <li key={s.id}><button type="button" className="as-cell" data-tone={s.tone} onClick={() => onAsk(s.question)}>
            <span className="as-text"><span className="as-head"><strong>{s.title}</strong><span className="as-state">{s.state}</span></span><span className="as-about">{s.role ? `${s.role}, ${s.about}` : s.about}</span><small>{s.detail}</small></span><ArrowRight size={16} aria-hidden="true" />
          </button></li>)
          : quiet ? items.map(s => <li key={s.id}><button type="button" className="as-cell" data-tone={s.tone} onClick={() => onAsk(s.question)}>
            <span className="as-text"><strong>{s.title}</strong><small>{s.about} · <span className="as-state">{s.state}</span></small></span><ArrowRight size={16} aria-hidden="true" />
          </button></li>)
          : items.map(s => { const Icon = icons[s.id] ?? Sparkles; return <li key={s.id}><button type="button" className="as-cell" data-tone={s.tone} onClick={() => onAsk(s.question)}>
            <span className="as-icon"><Icon size={18} aria-hidden="true" /></span>
            <span className="as-text"><strong>{s.title}</strong><small>{s.about}</small><span className="as-state">{s.state}</span></span><ArrowRight size={16} aria-hidden="true" />
          </button></li>; })}
      </ul>
      {topic && <button type="button" className="as-more" onClick={() => setPage(n => n + 1)}><RefreshCw size={14} aria-hidden="true" />More questions</button>}
    </div>
  </section>;
}
