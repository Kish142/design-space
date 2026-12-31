import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Suggestion } from "../ask-answers";
import "./ask-suggestions.css";

export type SuggestionLayout = "list" | "lead" | "cards" | "pills";
type Props = { layout: SuggestionLayout; items: Suggestion[]; icons: Record<string, LucideIcon>; onAsk: (question: string) => void };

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
