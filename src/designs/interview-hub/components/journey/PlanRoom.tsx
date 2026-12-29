import { Check, MessageSquare, Phone, Play, Plus, Users, Video } from "lucide-react";
import type { Person } from "../../journey.types";
import { manners, settings } from "../../journey-data";
import type { Setup, StudioJob } from "../../studio.types";
import { lengths } from "../../studio-data";
import { Choice, LevelChoice, ModeChoice } from "../studio/StudioParts";
import { focusOf, mannerMood, presets } from "./table-data";
import "./plan-room.css";

const placeIcons = { call: Video, room: Users, phone: Phone };
const initials = (name: string) => name.replace("Dr ", "").split(" ").map(part => part[0]).join("");

/** The interview as a plan: who asks, for how long, and in what mood. No drawings. */
export function PlanRoom({ job, people, setup, onSetup, onStart }: { job: StudioJob; people: Person[]; setup: Setup; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const panel = setup.seatIds.map(id => people.find(person => person.id === id)).filter((person): person is Person => Boolean(person));
  const manner = setup.manner ?? "neutral";
  const setting = setup.setting ?? "call";
  const lead = panel[0];
  // The lead asks for longer than the others.
  const weights = panel.map((_, index) => (index === 0 ? 2 : 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const shares = weights.map((weight, index) => (index === 0 ? setup.minutes - weights.slice(1).reduce((sum, other) => sum + Math.round((setup.minutes * other) / total), 0) : Math.round((setup.minutes * weight) / total)));
  const toggle = (id: string) => {
    if (setup.seatIds.includes(id)) { if (setup.seatIds.length > 1) onSetup({ seatIds: setup.seatIds.filter(item => item !== id) }); return; }
    onSetup({ seatIds: [...setup.seatIds, id].slice(-3) });
  };
  const applyPreset = (preset: (typeof presets)[number]) => {
    const ids = [setup.seatIds[0], ...people.map(person => person.id).filter(id => id !== setup.seatIds[0])].slice(0, preset.people);
    onSetup({ ...preset.setup, seatIds: ids });
  };
  const active = presets.find(preset => Object.entries(preset.setup).every(([key, value]) => setup[key as keyof Setup] === value) && preset.people === panel.length);

  return (
    <div className="pln">
      <div className="pln-presets" role="group" aria-label="Quick start" data-design-id="pln-presets" data-design-name="Quick start">
        <h2>Build your interview</h2>
        <div>{presets.map(preset => <button key={preset.id} type="button" data-tone={preset.tone} aria-pressed={active?.id === preset.id} onClick={() => applyPreset(preset)}><strong>{preset.name}</strong><span>{preset.note}</span></button>)}</div>
      </div>

      <div className="pln-grid">
        <div className="pln-build">
          <section className="pln-card" aria-labelledby="pln-people" data-design-id="pln-people-card" data-design-name="Interviewers">
            <header><h3 id="pln-people">Interview panel</h3><span>{panel.length} of 3 chosen</span></header>
            <ul className="pln-people">
              {people.map(person => { const on = setup.seatIds.includes(person.id); const focus = focusOf[person.id]; return <li key={person.id}><button type="button" data-tone={focus?.tone} aria-pressed={on} onClick={() => toggle(person.id)}>
                <b aria-hidden="true">{initials(person.name)}</b>
                <span><strong>{person.name}</strong>{person.job}</span>
                <q>{person.asks}</q>
                <em>{focus?.tag}</em>
                <i aria-hidden="true">{on ? <Check size={14} strokeWidth={3.5} /> : <Plus size={14} strokeWidth={3} />}</i>
              </button></li>; })}
            </ul>
            <p className="pln-small">All interviewers are fictional.</p>
          </section>

          <section className="pln-card pln-how" aria-label="How it runs" data-design-id="pln-how" data-design-name="How it runs">
            <div><h3>Manner</h3><div className="pln-seg" role="group" aria-label="Manner">{manners.map(item => <button key={item.id} type="button" data-tone={mannerMood[item.id]} aria-pressed={manner === item.id} onClick={() => onSetup({ manner: item.id })}>{item.label}</button>)}</div><p>{manners.find(item => item.id === manner)?.note}.</p></div>
            <div><h3>Where</h3><div className="pln-seg" role="group" aria-label="Where">{settings.map(item => { const Icon = placeIcons[item.id]; return <button key={item.id} type="button" aria-pressed={setting === item.id} onClick={() => onSetup({ setting: item.id, ...(item.id === "phone" ? { mode: "voice" as const } : {}) })}><Icon size={15} aria-hidden="true" />{item.label}</button>; })}</div></div>
            <div className="pln-row"><ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} /><LevelChoice value={setup.level} onChange={level => onSetup({ level })} /><Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.map(id => ({ id, label: id }))} /></div>
            <div className="pln-row pln-switches">
              <label><input type="checkbox" checked={setup.followUps ?? false} onChange={event => onSetup({ followUps: event.target.checked })} /> Adaptive follow-ups</label>
              <label><input type="checkbox" checked={setup.tips} onChange={event => onSetup({ tips: event.target.checked })} /> Tips after each answer</label>
            </div>
          </section>
        </div>

        <aside className="pln-sheet" data-design-id="pln-sheet" data-design-name="Your interview plan">
          <p className="pln-role">{setup.role}</p>
          <div className="pln-open"><MessageSquare size={18} aria-hidden="true" /><span>{lead.name} opens with</span></div>
          <blockquote>{lead.asks}</blockquote>
          <h3>Who asks, and for how long</h3>
          <div className="pln-time" aria-hidden="true">{panel.map((person, index) => <i key={person.id} data-tone={focusOf[person.id]?.tone} style={{ flexGrow: shares[index] }} />)}</div>
          <ol>{panel.map((person, index) => <li key={person.id} data-tone={focusOf[person.id]?.tone}><i aria-hidden="true" /><span><strong>{person.name}</strong>{focusOf[person.id]?.tag}</span><b>{shares[index]} min</b></li>)}</ol>
          <dl>
            <div><dt>Manner</dt><dd>{manners.find(item => item.id === manner)?.label}</dd></div>
            <div><dt>Follow-ups</dt><dd>{setup.followUps ? "On" : "Off"}</dd></div>
            <div><dt>Tips</dt><dd>{setup.tips ? "After each answer" : "At the end"}</dd></div>
          </dl>
          <button type="button" onClick={onStart}><Play size={15} fill="currentColor" aria-hidden="true" /> Start the {job.id === "nurse" ? "clinical" : "technical"} interview</button>
        </aside>
      </div>
    </div>
  );
}
