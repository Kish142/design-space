import { useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import type { Suggestion } from "../ask-answers";
import { Art } from "./AskArt";
import type { ArtKind } from "./AskArt";
import "./ask-suggestions.css";

type Topic = { id: ArtKind; label: string; items: string[] };
type Props = { personal: string; items: Suggestion[]; topics: Topic[]; onAsk: (question: string) => void };

/** Things to ask: the user's own next steps first, general topics beside them. Pressing one asks its full question. */
export function AskSuggestions({ personal, items, topics, onAsk }: Props) {
  const [open, setOpen] = useState("personal");
  const [page, setPage] = useState(0);
  const topic = topics.find(t => t.id === open);
  const tabs = [{ id: "personal", label: personal, art: "career" as ArtKind }, ...topics.map(t => ({ id: t.id as string, label: t.label, art: t.id }))];
  const choose = (id: string) => { setOpen(id); setPage(0); };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex(t => t.id === open) + step + tabs.length) % tabs.length];
    choose(next.id);
    document.getElementById(`as-tab-${next.id}`)?.focus();
  };
  const questions = topic ? [0, 1, 2, 3].map(k => topic.items[(page * 4 + k) % topic.items.length]) : [];

  return <section className="as-merged" aria-label="Things to ask">
    <div className="as-tabs" role="tablist" aria-label="What would you like help with?" onKeyDown={onKey}>
      {tabs.map(t => <button key={t.id} id={`as-tab-${t.id}`} type="button" role="tab" aria-selected={t.id === open} aria-controls="as-panel" tabIndex={t.id === open ? 0 : -1} onClick={() => choose(t.id)}>
        <Art kind={t.art} className="as-art" />{t.label}
      </button>)}
    </div>
    <div className="as-panel" data-cards={!topic && !items.some(s => s.job)} id="as-panel" role="tabpanel" aria-labelledby={`as-tab-${open}`}>
      <ul>
        {topic ? questions.map(question => <li key={question}><button type="button" className="as-cell" onClick={() => onAsk(question)}><span className="as-question">{question}</span><ArrowRight size={16} aria-hidden="true" /></button></li>)
          : items.map(s => <li key={s.id}><button type="button" className="as-cell" data-tone={s.tone} onClick={() => onAsk(s.question)}>
            {s.job ? <span className="as-text"><span className="as-head"><strong>{s.job.title}</strong><span className="as-state">{s.job.state}</span></span><span className="as-about">{s.job.about}</span><small>{s.job.detail}</small></span>
              : <span className="as-text"><span className="as-reason">{s.reason}</span><strong>{s.question}</strong></span>}
            <ArrowRight size={16} aria-hidden="true" />
          </button></li>)}
      </ul>
      {topic && <button type="button" className="as-more" onClick={() => setPage(n => n + 1)}><RefreshCw size={14} aria-hidden="true" />More questions</button>}
    </div>
  </section>;
}
