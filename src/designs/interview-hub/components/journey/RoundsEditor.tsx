import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Trash2, Undo2 } from "lucide-react";
import type { Person, Round } from "../../journey.types";
import { nextRound, shortDate, whenText } from "../../journey-data";
import { areaLabels } from "../../prep-data";
import type { AreaId } from "../../prep.types";
import { skillIcons } from "./skill-icons";
import "./explore.css";
import "./journey-pages.css";

const templates: { name: string; tests: AreaId[] }[] = [
  { name: "Recruiter screening", tests: ["communication", "experience"] },
  { name: "Skills test", tests: ["knowledge", "problem"] },
  { name: "Case study", tests: ["problem", "judgment"] },
  { name: "Presentation", tests: ["communication", "role"] },
  { name: "Panel interview", tests: ["communication", "judgment", "role"] },
  { name: "Final discussion", tests: ["communication", "experience"] },
  { name: "Something else", tests: [] },
];
const skills = Object.keys(areaLabels) as AreaId[];

/** Every round in order on the left, and the chosen round open on the right. Changes are saved as you make them. */
export function RoundsEditor({ rounds, people, onChange, onDone }: { rounds: Round[]; people: Person[]; onChange: (rounds: Round[]) => void; onDone: () => void }) {
  const upcoming = nextRound(rounds);
  const [picked, setPicked] = useState(upcoming?.id ?? rounds[0].id);
  const [adding, setAdding] = useState(false);
  const [removed, setRemoved] = useState<{ round: Round; index: number }>();
  const index = Math.max(0, rounds.findIndex(round => round.id === picked));
  const round = rounds[index];
  const patch = (change: Partial<Round>) => onChange(rounds.map(item => item.id === round.id ? { ...item, ...change } : item));

  function move(by: number) {
    const next = [...rounds];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  }
  function add(name: string, tests: AreaId[]) {
    let number = rounds.length + 1;
    while (rounds.some(item => item.id === `added-${number}`) || removed?.round.id === `added-${number}`) number += 1;
    const id = `added-${number}`;
    onChange([...rounds, { id, name: name === "Something else" ? "" : name, tests, date: "", seatId: people[0].id, done: false }]);
    setPicked(id);
    setAdding(false);
  }
  function remove() {
    setRemoved({ round, index });
    setPicked((rounds[index + 1] ?? rounds[index - 1]).id);
    onChange(rounds.filter(item => item.id !== round.id));
  }
  function undo() {
    if (!removed) return;
    onChange([...rounds.slice(0, removed.index), removed.round, ...rounds.slice(removed.index)]);
    setPicked(removed.round.id);
    setRemoved(undefined);
  }

  return (
    <div className="exp rnd">
      <header className="jny-head"><h2>Edit your rounds</h2><button type="button" className="st-primary" onClick={onDone}><Check size={16} strokeWidth={3} aria-hidden="true" /> Done</button></header>
      <div className="rnd-main">
        <nav aria-label="Rounds" data-design-id="rnd-list" data-design-name="Rounds">
          <ol className="jny-rounds">{rounds.map((item, place) => <li key={item.id}><button type="button" data-state={item.done ? "done" : item.id === upcoming?.id ? "next" : "later"} aria-pressed={item.id === round.id} onClick={() => setPicked(item.id)}><i aria-hidden="true">{item.done ? <Check size={18} strokeWidth={3} /> : place + 1}</i><span><strong>{item.name || "Unnamed round"}</strong>{item.date ? `${shortDate(item.date)}, ${whenText(item).toLowerCase()}` : whenText(item)}</span></button></li>)}</ol>
          {removed && <p className="rnd-undo" role="status"><span>{removed.round.name || "Round"} removed</span><button type="button" onClick={undo}><Undo2 size={15} aria-hidden="true" /> Undo</button></p>}
          <button type="button" className="rnd-add" aria-expanded={adding} onClick={() => setAdding(!adding)}><Plus size={18} aria-hidden="true" /> Add a round</button>
          {adding && <ul className="rnd-types">{templates.map(item => <li key={item.name}><button type="button" onClick={() => add(item.name, item.tests)}>{item.name}</button></li>)}</ul>}
        </nav>

        <section className="rnd-card" aria-label={round.name || "Unnamed round"} data-design-id="rnd-round" data-design-name="Chosen round">
          <header>
            <label htmlFor="rnd-name">Round {index + 1} of {rounds.length}</label>
            <input id="rnd-name" key={round.id} autoFocus={round.name === ""} value={round.name} placeholder="Name this round" onChange={event => patch({ name: event.target.value })} />
            <div>
              <button type="button" aria-label="Move earlier" title="Move earlier" disabled={index === 0} onClick={() => move(-1)}><ArrowUp size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Move later" title="Move later" disabled={index === rounds.length - 1} onClick={() => move(1)}><ArrowDown size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Remove round" title="Remove round" disabled={rounds.length === 1} onClick={remove}><Trash2 size={18} aria-hidden="true" /></button>
            </div>
          </header>
          <div className="rnd-body">
            <div className="rnd-when">
              <label>When is it?<input type="date" value={round.date} onChange={event => patch({ date: event.target.value })} /></label>
              <label className="rnd-done"><input type="checkbox" role="switch" checked={round.done} onChange={event => patch({ done: event.target.checked })} /> It is finished</label>
            </div>
            <fieldset><legend>Who will you meet?</legend><div className="rnd-people">{people.map(person => <button key={person.id} type="button" aria-pressed={person.id === round.seatId} onClick={() => patch({ seatId: person.id })}>{person.job}</button>)}</div></fieldset>
            <fieldset><legend>What does it check?</legend><div className="rnd-skills">{skills.map(id => { const on = round.tests.includes(id); const Icon = skillIcons[id]; return <button key={id} type="button" aria-pressed={on} onClick={() => patch({ tests: on ? round.tests.filter(item => item !== id) : [...round.tests, id] })}><i aria-hidden="true">{on ? <Check size={18} strokeWidth={3} /> : <Icon size={19} />}</i>{areaLabels[id]}</button>; })}</div></fieldset>
          </div>
        </section>
      </div>
    </div>
  );
}
