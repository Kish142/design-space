import { Check, Play } from "lucide-react";
import type { FaceStyle, Person } from "../../journey.types";
import { manners, settings } from "../../journey-data";
import type { Setup, StudioJob } from "../../studio.types";
import { lengths } from "../../studio-data";
import { Choice, LevelChoice, ModeChoice } from "../studio/StudioParts";
import { Face } from "./Face";

const styles: { id: FaceStyle; label: string }[] = [{ id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }, { id: "initials", label: "Initials only" }, { id: "voice", label: "Voice only" }];
const maxPanel = 3;

export function InterviewRoom({ job, people, setup, style, onStyle, onSetup, onStart }: { job: StudioJob; people: Person[]; setup: Setup; style: FaceStyle; onStyle: (style: FaceStyle) => void; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const panel = setup.seatIds.map(id => people.find(person => person.id === id)).filter((person): person is Person => Boolean(person));
  const manner = setup.manner ?? "neutral";
  const setting = setup.setting ?? "call";
  const toggle = (id: string) => {
    if (setup.seatIds.includes(id)) { if (setup.seatIds.length > 1) onSetup({ seatIds: setup.seatIds.filter(item => item !== id) }); return; }
    onSetup({ seatIds: [...setup.seatIds, id].slice(-maxPanel) });
  };
  return (
    <>
      <section className="ivj-stage" data-setting={setting} aria-label="Your interview room" data-design-id="ivj-stage" data-design-name="Room preview">
        <ul>{Array.from({ length: maxPanel }, (_, index) => {
          const person = panel[index];
          return <li key={person?.id ?? index} data-empty={!person}>{person ? <><Face person={person} style={setting === "phone" ? "voice" : style} /><p><strong>{person.name}</strong>{person.job}</p></> : <span>Empty seat<small>Add someone from below</small></span>}</li>;
        })}</ul>
        <div className="ivj-opening"><p>{panel.length > 1 ? `${panel.length}-person panel` : "One to one"}. {panel[0].name.replace("Dr ", "").split(" ")[0]} will open with:</p><q>{panel[0].asks}</q></div>
      </section>
      <div className="ivj-room-options">
        <section aria-labelledby="ivj-cast-title" data-design-id="ivj-cast" data-design-name="Interviewers">
          <header><h2 id="ivj-cast-title">Choose up to {maxPanel} interviewers</h2><Choice<FaceStyle> label="How they look" value={style} onChange={onStyle} options={styles} /></header>
          <ul className="ivj-cast">{people.map(person => { const on = setup.seatIds.includes(person.id); return <li key={person.id}><button type="button" aria-pressed={on} onClick={() => toggle(person.id)}><Face person={person} style={style} /><span><strong>{person.name}</strong>{person.job}</span>{on && <b aria-hidden="true"><Check size={13} strokeWidth={3.5} /></b>}</button></li>; })}</ul>
          <p className="ivj-note">All interviewers are fictional.</p>
        </section>
        <section className="st-card ivj-behave" data-design-id="ivj-behave" data-design-name="How they behave">
          <fieldset><legend>Manner</legend><div>{manners.map(item => <button key={item.id} type="button" aria-pressed={manner === item.id} onClick={() => onSetup({ manner: item.id })}><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
          <fieldset><legend>Where</legend><div className="ivj-three">{settings.map(item => <button key={item.id} type="button" aria-pressed={setting === item.id} onClick={() => onSetup({ setting: item.id, ...(item.id === "phone" ? { mode: "voice" as const } : {}) })}><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
          <label className="ivj-switch"><input type="checkbox" checked={setup.followUps ?? false} onChange={event => onSetup({ followUps: event.target.checked })} /><span><strong>Adaptive follow-ups</strong>Asks a second question about what you said</span></label>
          <label className="ivj-switch"><input type="checkbox" checked={setup.tips} onChange={event => onSetup({ tips: event.target.checked })} /><span><strong>Feedback after each answer</strong>Turn off for a realistic run</span></label>
        </section>
      </div>
      <div className="ivj-startbar">
        <ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} />
        <LevelChoice value={setup.level} onChange={level => onSetup({ level })} />
        <Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.map(id => ({ id, label: id }))} />
        <button type="button" className="st-primary" onClick={onStart}><Play size={15} fill="currentColor" aria-hidden="true" /> Start the {job.id === "nurse" ? "clinical" : "technical"} interview</button>
      </div>
    </>
  );
}
