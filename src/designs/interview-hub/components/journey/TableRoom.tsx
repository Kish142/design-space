import { Check, Clock3, Flame, Mic, PenLine, Play, Plus, Sparkles, Sun, Target, Video } from "lucide-react";
import type { FaceStyle, Person } from "../../journey.types";
import { manners, settings } from "../../journey-data";
import { modeLabels } from "../../boss-data";
import type { Setup, StudioJob } from "../../studio.types";
import { lengths, levelLabels } from "../../studio-data";
import { VoiceWave } from "../boss/BossArt";
import { InterviewerArt } from "../home/InterviewerArt";
import { Portrait } from "../studio/Portrait";
import { Choice, LevelChoice, ModeChoice } from "../studio/StudioParts";
import { cartoons } from "./face-data";
import { focusOf, mannerMood, presets } from "./table-data";
import "./table-room.css";

const styles: { id: FaceStyle; label: string }[] = [{ id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }, { id: "initials", label: "Initials" }, { id: "voice", label: "Voice only" }];
const presetIcons = { warm: Sun, real: Target, stress: Flame };
const modeIcons = { video: Video, voice: Mic, written: PenLine };
const initials = (name: string) => name.replace("Dr ", "").split(" ").map(part => part[0]).join("");
const firstName = (name: string) => name.replace("Dr ", "").split(" ")[0];

/** A person with no background, so they can sit in the room. */
function Sitter({ person, style }: { person: Person; style: FaceStyle }) {
  if (style === "professional") return <Portrait look={person.look} bare />;
  if (style === "cartoon") return <InterviewerArt look={cartoons[person.look]} />;
  return <div className="tbl-orb" data-tone={focusOf[person.id]?.tone}>{style === "voice" ? <VoiceWave /> : initials(person.name)}</div>;
}

export function TableRoom({ job, people, setup, style, onStyle, onSetup, onStart }: { job: StudioJob; people: Person[]; setup: Setup; style: FaceStyle; onStyle: (style: FaceStyle) => void; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const panel = setup.seatIds.map(id => people.find(person => person.id === id)).filter((person): person is Person => Boolean(person));
  const manner = setup.manner ?? "neutral";
  const setting = setup.setting ?? "call";
  const shown = setting === "phone" ? "voice" : style;
  const lead = panel[0];
  // The person speaking sits in the middle.
  const chairs: (Person | undefined)[] = [panel[1], panel[0], panel[2]];
  const ModeIcon = modeIcons[setup.mode];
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
    <div className="tbl">
      <div className="tbl-presets" role="group" aria-label="Quick start" data-design-id="tbl-presets" data-design-name="Quick start">
        {presets.map(preset => { const Icon = presetIcons[preset.id as keyof typeof presetIcons]; return <button key={preset.id} type="button" data-tone={preset.tone} aria-pressed={active?.id === preset.id} onClick={() => applyPreset(preset)}><i><Icon size={20} aria-hidden="true" /></i><span><strong>{preset.name}</strong>{preset.note}</span></button>; })}
      </div>

      <section className="tbl-scene" data-setting={setting} data-mood={mannerMood[manner]} aria-label="Your interview room" data-design-id="tbl-scene" data-design-name="Interview table">
        <div className="tbl-wall" aria-hidden="true">
          <div className="tbl-window"><i /><i /><i /><b /></div>
          <div className="tbl-board"><i /><i /><i /></div>
          <svg className="tbl-plant" viewBox="0 0 90 150"><path d="M45 110C10 90 8 55 20 40c18 12 30 40 25 70z" fill="#2E8B6E" /><path d="M45 110c35-18 40-55 28-76-20 14-33 46-28 76z" fill="#1F6F57" /><path d="M45 108C30 70 34 30 46 8c15 24 14 66-1 100z" fill="#46A684" /><path d="M24 108h42l-6 40H30z" fill="#C97B54" /></svg>
        </div>
        <p className="tbl-bubble"><span>{panel.length > 1 ? `Panel of ${panel.length}` : "One to one"} · {firstName(lead.name)} opens</span>“{lead.asks}”</p>
        <ul className="tbl-chairs">
          {chairs.map((person, index) => <li key={person?.id ?? `empty-${index}`} data-lead={index === 1} data-empty={!person}>
            {person ? <><div className="tbl-sitter"><Sitter person={person} style={shown} /></div><p className="tbl-plate" data-tone={focusOf[person.id]?.tone}><strong>{person.name}</strong>{person.job}</p></>
              : <><div className="tbl-chair" aria-hidden="true"><svg viewBox="0 0 120 130"><path d="M26 14h68a10 10 0 0 1 10 10v66H16V24a10 10 0 0 1 10-10z" /><path d="M8 92h104v16H8zM22 108h8v20h-8zM90 108h8v20h-8z" /></svg><Plus size={22} /></div><p className="tbl-plate" data-empty="true"><strong>Empty chair</strong>Invite someone below</p></>}
          </li>)}
        </ul>
        <div className="tbl-table" aria-hidden="true">
          <span className="tbl-note"><ModeIcon size={15} /> You · {modeLabels[setup.mode]}</span>
          <span className="tbl-mug" />
          <span className="tbl-note"><Clock3 size={15} /> {setup.minutes} min · {levelLabels[setup.level]}</span>
        </div>
      </section>

      <section aria-labelledby="tbl-guests" data-design-id="tbl-guests" data-design-name="Interviewers">
        <header className="tbl-head"><h2 id="tbl-guests">Who sits at your table?</h2><Choice<FaceStyle> label="How they look" value={style} onChange={onStyle} options={styles} /></header>
        <ul className="tbl-guests">
          {people.map(person => { const on = setup.seatIds.includes(person.id); const focus = focusOf[person.id]; return <li key={person.id}><button type="button" data-tone={focus?.tone} aria-pressed={on} onClick={() => toggle(person.id)}>
            <span className="tbl-avatar"><Sitter person={person} style={style} /></span>
            <strong>{person.name}</strong><span>{person.job}</span><em>{focus?.tag}</em>
            <b aria-hidden="true">{on ? <Check size={14} strokeWidth={3.5} /> : <Plus size={14} strokeWidth={3} />}</b>
          </button></li>; })}
        </ul>
        <p className="tbl-small">All interviewers are fictional. Up to three can sit at once.</p>
      </section>

      <div className="tbl-options">
        <fieldset className="tbl-card" data-design-id="tbl-manner" data-design-name="Manner"><legend>How should they behave?</legend><div className="tbl-manners">{manners.map(item => <button key={item.id} type="button" data-tone={mannerMood[item.id]} aria-pressed={manner === item.id} onClick={() => onSetup({ manner: item.id })}><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
        <fieldset className="tbl-card" data-design-id="tbl-place" data-design-name="Place"><legend>Where are you meeting?</legend><div className="tbl-places">{settings.map(item => <button key={item.id} type="button" data-place={item.id} aria-pressed={setting === item.id} onClick={() => onSetup({ setting: item.id, ...(item.id === "phone" ? { mode: "voice" as const } : {}) })}><i aria-hidden="true" /><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
        <div className="tbl-card tbl-switches" data-design-id="tbl-extras" data-design-name="Extras">
          <label><input type="checkbox" checked={setup.followUps ?? false} onChange={event => onSetup({ followUps: event.target.checked })} /><span><strong>Adaptive follow-ups</strong>They question what you said</span></label>
          <label><input type="checkbox" checked={setup.tips} onChange={event => onSetup({ tips: event.target.checked })} /><span><strong>Tips after each answer</strong>Off feels like the real day</span></label>
        </div>
      </div>

      <div className="tbl-start" data-mood={mannerMood[manner]}>
        <ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} />
        <LevelChoice value={setup.level} onChange={level => onSetup({ level })} />
        <Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.map(id => ({ id, label: id }))} />
        <button type="button" className="st-primary" onClick={onStart}>{active ? <Sparkles size={15} aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />} Enter the {job.id === "nurse" ? "clinical" : "technical"} interview</button>
      </div>
    </div>
  );
}
