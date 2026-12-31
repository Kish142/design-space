import { useState } from "react";
import { ArrowRight, Check, CornerDownRight, Lightbulb, MessageSquare, Plus } from "lucide-react";
import type { Person } from "../../journey.types";
import type { CharacterAction, Setup } from "../../studio.types";
import { Portrait } from "../studio/Portrait";
import { actions, afterAnswer, focusOf } from "./table-data";
import "./characters.css";

/** Lets you see the lead character act before you start. */
export function Reactions({ name, value, onChange }: { name: string; value: CharacterAction; onChange: (action: CharacterAction) => void }) {
  return <div className="cst-react" role="group" aria-label={`See ${name} react`} data-design-id="cst-react" data-design-name="Reactions"><h3>See {name} react</h3>{actions.map(item => <button key={item.id} type="button" aria-pressed={item.id === value} onClick={() => onChange(item.id)}>{item.label}</button>)}</div>;
}

/** The six characters stand in one line. The one you point at asks its question. */
export function CharacterCards({ people, seatIds, onToggle }: { people: Person[]; seatIds: string[]; onToggle: (id: string) => void }) {
  const [near, setNear] = useState<string>();
  return (
    <ul className="cst-line">
      {people.map(person => { const place = seatIds.indexOf(person.id); const on = place >= 0; const asking = near === person.id; return <li key={person.id}><button type="button" data-tone={focusOf[person.id]?.tone} aria-pressed={on} onClick={() => onToggle(person.id)} onPointerEnter={() => setNear(person.id)} onPointerLeave={() => setNear(undefined)} onFocus={() => setNear(person.id)} onBlur={() => setNear(undefined)}>
        <span className="cst-stage"><Portrait look={person.look} bare action={asking ? "speaking" : undefined} /><q data-on={asking}>{person.asks}</q></span>
        <span className="cst-name"><strong>{person.name}</strong>{person.job}</span>
        <i>{on ? <><Check size={13} strokeWidth={3.5} aria-hidden="true" /> {place === 0 ? "Asks first" : "At the table"}</> : <><Plus size={13} strokeWidth={3} aria-hidden="true" /> Invite</>}</i>
      </button></li>; })}
    </ul>
  );
}

/** What happens between your answer and the next question, drawn as the order it happens in. */
export function AfterAnswer({ jobId, name, followUps, tips, onSetup }: { jobId: string; name: string; followUps: boolean; tips: boolean; onSetup: (patch: Partial<Setup>) => void }) {
  const example = afterAnswer[jobId] ?? afterAnswer.developer;
  return (
    <section className="tbl-card cst-after" aria-labelledby="cst-after-title" data-design-id="cst-after" data-design-name="After each answer">
      <h3 id="cst-after-title">What happens after each answer?</h3>
      <ol>
        <li data-kind="you"><MessageSquare size={17} aria-hidden="true" /><strong>You answer</strong><p>“{example.answer}”</p></li>
        <li data-kind="follow" data-on={followUps}>
          <label><CornerDownRight size={17} aria-hidden="true" /><strong>Follow-up question</strong><input type="checkbox" role="switch" checked={followUps} onChange={event => onSetup({ followUps: event.target.checked })} /></label>
          <p>{followUps ? `${name}: “${example.follow}”` : "Off. No questions about what you said."}</p>
        </li>
        <li data-kind="tip" data-on={tips}>
          <label><Lightbulb size={17} aria-hidden="true" /><strong>Instant tip</strong><input type="checkbox" role="switch" checked={tips} onChange={event => onSetup({ tips: event.target.checked })} /></label>
          <p>{tips ? `“${example.tip}”` : "Off. You get your tips in the report."}</p>
        </li>
        <li data-kind="next"><ArrowRight size={17} aria-hidden="true" /><strong>Next question</strong><p>{followUps || tips ? "When you are ready" : "Straight away, like the real day"}</p></li>
      </ol>
    </section>
  );
}
