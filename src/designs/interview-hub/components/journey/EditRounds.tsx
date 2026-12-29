import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import type { Person, Round } from "../../journey.types";
import { nextRound, shortDate, whenText } from "../../journey-data";
import { areaLabels } from "../../prep-data";
import type { AreaId } from "../../prep.types";

const templates: { name: string; tests: AreaId[] }[] = [
  { name: "Recruiter screening", tests: ["communication", "experience"] },
  { name: "Skills test", tests: ["knowledge", "problem"] },
  { name: "Case study", tests: ["problem", "judgment"] },
  { name: "Presentation", tests: ["communication", "role"] },
  { name: "Panel interview", tests: ["communication", "judgment", "role"] },
  { name: "Final discussion", tests: ["communication", "experience"] },
];

export function EditRounds({ rounds, people, onChange, onDone }: { rounds: Round[]; people: Person[]; onChange: (rounds: Round[]) => void; onDone: () => void }) {
  const upcoming = nextRound(rounds);
  const patch = (id: string, change: Partial<Round>) => onChange(rounds.map(round => (round.id === id ? { ...round, ...change } : round)));
  const move = (index: number, by: number) => {
    const next = [...rounds];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };
  const add = (name: string, tests: AreaId[]) => {
    let number = rounds.length + 1;
    while (rounds.some(round => round.id === `added-${number}`)) number += 1;
    onChange([...rounds, { id: `added-${number}`, name, tests, date: "", seatId: people[0].id, done: false }]);
  };

  return (
    <div className="ivj-rounds">
      <section aria-label="Your rounds" data-design-id="ivj-round-list" data-design-name="Rounds">
        <ol>{rounds.map((round, index) => <li key={round.id} className="ivj-round" data-state={round.done ? "done" : round.id === upcoming?.id ? "next" : "later"}>
          <b className="ivj-num">{round.done ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : index + 1}</b>
          <div className="ivj-round-body">
            <div className="ivj-round-head">
              <input aria-label={`Name of round ${index + 1}`} value={round.name} onChange={event => patch(round.id, { name: event.target.value })} />
              <em>{whenText(round)}</em>
              <button type="button" aria-label={`Move ${round.name} earlier`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
              <button type="button" aria-label={`Move ${round.name} later`} disabled={index === rounds.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
              <button type="button" aria-label={`Remove ${round.name}`} disabled={rounds.length === 1} onClick={() => onChange(rounds.filter(item => item.id !== round.id))}><Trash2 size={16} /></button>
            </div>
            <div className="ivj-round-fields">
              <label>Date<input type="date" value={round.date} onChange={event => patch(round.id, { date: event.target.value })} /></label>
              <label>Who you'll meet<select value={round.seatId} onChange={event => patch(round.id, { seatId: event.target.value })}>{people.map(person => <option key={person.id} value={person.id}>{person.job}</option>)}</select></label>
              <label className="ivj-done"><input type="checkbox" checked={round.done} onChange={event => patch(round.id, { done: event.target.checked })} /> Finished</label>
            </div>
            <fieldset><legend>What it tests</legend>{(Object.keys(areaLabels) as AreaId[]).map(id => { const on = round.tests.includes(id); return <button key={id} type="button" aria-pressed={on} onClick={() => patch(round.id, { tests: on ? round.tests.filter(item => item !== id) : [...round.tests, id] })}>{areaLabels[id]}</button>; })}</fieldset>
          </div>
        </li>)}</ol>
      </section>
      <aside>
        <div className="st-card" data-design-id="ivj-round-add" data-design-name="Add a round">
          <h2>Add a round</h2><p>Every employer hires differently.</p>
          <ul>{templates.map(item => <li key={item.name}><button type="button" onClick={() => add(item.name, item.tests)}><Plus size={15} aria-hidden="true" />{item.name}</button></li>)}<li><button type="button" onClick={() => add("New round", [])}><Plus size={15} aria-hidden="true" />Something else</button></li></ul>
        </div>
        <div className="st-card ivj-mini" data-design-id="ivj-round-preview" data-design-name="Journey preview">
          <h2>Your journey</h2>
          <ol>{rounds.map(round => <li key={round.id} data-state={round.done ? "done" : round.id === upcoming?.id ? "next" : "later"}><i /><strong>{round.name || "Unnamed round"}</strong><span>{shortDate(round.date)}</span></li>)}</ol>
          <button type="button" className="st-primary" onClick={onDone}>Done</button>
        </div>
      </aside>
    </div>
  );
}
