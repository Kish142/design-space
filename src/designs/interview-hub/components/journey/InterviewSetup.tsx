import { useState } from "react";
import type { ReactNode } from "react";
import { Annoyed, Armchair, Check, Ear, Flame, Meh, Mic, Monitor, PenLine, Phone, Play, Plus, Smile, Sun, Target, Video, X } from "lucide-react";
import type { FaceStyle, Person } from "../../journey.types";
import { manners, settings } from "../../journey-data";
import type { CharacterAction, Manner, Setting, Setup, StudioJob } from "../../studio.types";
import type { AnswerMode } from "../../boss.types";
import { clock, modeLabels } from "../../boss-data";
import { lengths, levelLabels, levels, schedule } from "../../studio-data";
import { VoiceWave } from "../boss/BossArt";
import { InterviewerArt } from "../home/InterviewerArt";
import { Portrait } from "../studio/Portrait";
import { Choice } from "../studio/StudioParts";
import { cartoons, isAi } from "./face-data";
import { afterAnswer, mannerAction, presets } from "./table-data";
import "./interview-setup.css";

const styles: { id: FaceStyle; label: string }[] = [{ id: "three", label: "3D characters" }, { id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }, { id: "initials", label: "Initials" }, { id: "voice", label: "Voice only" }];
const presetIcons = { warm: Sun, real: Target, stress: Flame };
const modeIcons = { video: Video, voice: Mic, written: PenLine };
const placeIcons = { call: Monitor, room: Armchair, phone: Phone };
const placeLabels: Record<Setting, string> = { call: "Video call", room: "In a room", phone: "Phone" };
const mannerIcons = { friendly: Smile, neutral: Meh, tough: Annoyed, quiet: Ear };
/** How the first question sounds in each manner. */
const opening: Record<Manner, string> = { friendly: "Take your time. ", neutral: "", tough: "Be exact, please. ", quiet: "" };
const seatNames = ["Leads", "Second", "Third"];
const firstName = (name: string) => name.replace("Dr ", "").split(" ")[0];
const letters = (name: string) => name.includes(" ") ? name.replace("Dr ", "").split(" ").map(part => part[0]).join("") : name.slice(0, 2);

function Face({ person, style, action }: { person: Person; style: FaceStyle; action?: CharacterAction }) {
  if (style === "voice") return <span className="rom-orb"><VoiceWave /></span>;
  if (style === "initials") return <span className="rom-orb">{letters(person.name)}</span>;
  if (style === "cartoon" && !isAi(person.look)) return <InterviewerArt look={cartoons[person.look]} />;
  return <Portrait look={person.look} bare action={action} />;
}

function Remove({ person, onLeave }: { person: Person; onLeave: (id: string) => void }) {
  return <button type="button" className="rom-remove" aria-label={`Remove ${person.name}`} onClick={() => onLeave(person.id)}><X size={14} strokeWidth={3} aria-hidden="true" /></button>;
}

/** One setting. The note says more about the choice when its label is not enough. */
function Row({ label, note, kind, children }: { label: string; note?: string; kind: "tiles" | "bars" | "line"; children: ReactNode }) {
  return <fieldset className="rom-row"><legend>{label}</legend><div data-kind={kind}>{children}</div>{note && <p>{note}</p>}</fieldset>;
}

/** Set up the whole interview on one screen: the room on the left changes with every choice. */
export function InterviewSetup({ general, job, people, setup, style, onStyle, onSetup, onStart }: { /** True for a role picked on Start here, which can be any profession. */ general: boolean; job: StudioJob; people: Person[]; setup: Setup; style: FaceStyle; onStyle: (style: FaceStyle) => void; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const [seat, setSeat] = useState(0);
  const groupFor = (id: FaceStyle) => people.filter(person => isAi(person.look) === (id === "three"));
  const group = groupFor(style);
  const panel = setup.seatIds.map(id => people.find(person => person.id === id)).filter((person): person is Person => Boolean(person));
  const lead = panel[0] ?? people[0];
  const manner = setup.manner ?? "neutral";
  const setting = setup.setting ?? "call";
  const shown = setting === "phone" ? "voice" : style;
  const parts = job.moments.filter(moment => setup.momentIds.includes(moment.id));
  const times = schedule(parts, setup.minutes);
  const active = presets.find(preset => Object.entries(preset.setup).every(([key, value]) => setup[key as keyof Setup] === value) && preset.people === panel.length);
  const example = (general ? afterAnswer.general : afterAnswer[job.id] ?? afterAnswer.general);

  /** Puts a person in the open seat. If they already sit somewhere else, the two swap. */
  function sit(id: string) {
    const ids = panel.map(person => person.id);
    const at = ids.indexOf(id);
    const place = Math.min(seat, ids.length);
    if (at >= 0 && place < ids.length) [ids[at], ids[place]] = [ids[place], ids[at]];
    else if (at < 0) ids[place] = id;
    onSetup({ seatIds: ids });
    setSeat(at >= 0 && place >= ids.length ? at : place);
  }
  function leave(id: string) {
    onSetup({ seatIds: panel.map(person => person.id).filter(item => item !== id) });
    setSeat(0);
  }
  /** Characters and people are two casts, so changing between them changes who sits here. */
  function changeStyle(next: FaceStyle) {
    if ((next === "three") !== (style === "three")) onSetup({ seatIds: groupFor(next).slice(0, panel.length).map(person => person.id) });
    onStyle(next);
  }
  function applyPreset(preset: (typeof presets)[number]) {
    const ids = [lead.id, ...panel.slice(1).map(person => person.id), ...group.map(person => person.id)];
    onSetup({ ...preset.setup, seatIds: [...new Set(ids)].slice(0, preset.people) });
    setSeat(0);
  }
  function togglePart(id: string) {
    const on = setup.momentIds.includes(id);
    if (on && parts.length === 1) return;
    onSetup({ momentIds: job.moments.map(moment => moment.id).filter(item => item === id ? !on : setup.momentIds.includes(item)) });
  }

  return (
    <div className="exp rom">
      <header className="rom-head">
        <h2>Set up your interview</h2>
        <div className="rom-presets" role="group" aria-label="Quick start" data-design-id="rom-presets" data-design-name="Quick start">
          {presets.map(preset => { const Icon = presetIcons[preset.id as keyof typeof presetIcons]; return <button key={preset.id} type="button" aria-pressed={active?.id === preset.id} title={preset.note} onClick={() => applyPreset(preset)}><Icon size={17} aria-hidden="true" /> {preset.name}</button>; })}
        </div>
      </header>

      <div className="rom-main">
        <section className="rom-card rom-stage" data-setting={setting} aria-label="Your interview room" data-design-id="rom-stage" data-design-name="Interview room">
          <div className="rom-scene">
            <div className="rom-lead">
              <button type="button" aria-pressed={seat === 0} aria-label={`${seatNames[0]}: ${lead.name}. Change`} onClick={() => setSeat(0)}><Face person={lead} style={shown} action={manner === "neutral" ? "speaking" : mannerAction[manner]} /><span className="rom-plate"><strong>{lead.name}</strong>{lead.job}</span></button>
              {panel.length > 1 && <Remove person={lead} onLeave={leave} />}
            </div>
            <div className="rom-talk">
              <p>How {firstName(lead.name)} asks</p>
              <q>{opening[manner]}{lead.asks}</q>
              <h3>{panel.length > 1 ? "Also asking" : "One to one"}</h3>
              <ul>
                {panel.slice(1).map((person, index) => <li key={person.id}><button type="button" aria-pressed={seat === index + 1} aria-label={`${seatNames[index + 1]}: ${person.name}. Change`} onClick={() => setSeat(index + 1)}><span className="rom-face"><Face person={person} style={shown} action={mannerAction[manner]} /></span><span><strong>{person.name}</strong>{person.job}</span></button><Remove person={person} onLeave={leave} /></li>)}
                {panel.length < 3 && <li><button type="button" data-empty="true" aria-pressed={seat >= panel.length} onClick={() => setSeat(panel.length)}><span className="rom-face"><Plus size={20} aria-hidden="true" /></span><span><strong>Add an interviewer</strong>Up to three</span></button></li>}
              </ul>
            </div>
          </div>
          <div className="rom-pick" data-design-id="rom-pick" data-design-name="Choose an interviewer">
            <header><h3>{seat >= panel.length ? "Who joins?" : ["Who leads?", "Who is second?", "Who is third?"][seat]}</h3><Choice<FaceStyle> label="How interviewers look" value={style} onChange={changeStyle} options={styles} /></header>
            <ul>{group.map(person => { const at = panel.findIndex(item => item.id === person.id); return <li key={person.id}><button type="button" aria-pressed={at === seat} data-seated={at >= 0} onClick={() => sit(person.id)}>
              <span className="rom-thumb"><Face person={person} style={style} />{at >= 0 && <i><Check size={11} strokeWidth={4} aria-hidden="true" /></i>}</span>
              <span><strong>{person.name}</strong>{person.job}</span>
            </button></li>; })}</ul>
            <small>All interviewers are fictional and played by AI.</small>
          </div>
        </section>

        <section className="rom-card rom-panel" aria-label="Interview settings" data-design-id="rom-panel" data-design-name="Settings">
          <Row label="Answer by" kind="tiles">{(Object.keys(modeIcons) as AnswerMode[]).map(id => { const Icon = modeIcons[id]; return <button key={id} type="button" aria-pressed={setup.mode === id} onClick={() => onSetup({ mode: id, ...(id === "video" && setting === "phone" ? { setting: "call" as const } : {}) })}><Icon size={20} aria-hidden="true" />{modeLabels[id]}</button>; })}</Row>
          <Row label="Where" kind="tiles">{settings.map(({ id }) => { const Icon = placeIcons[id]; return <button key={id} type="button" aria-pressed={setting === id} onClick={() => onSetup({ setting: id, ...(id === "phone" ? { mode: "voice" as const } : {}) })}><Icon size={20} aria-hidden="true" />{placeLabels[id]}</button>; })}</Row>
          <Row label="Interviewers are" note={manners.find(item => item.id === manner)?.note} kind="tiles">{manners.map(({ id, label }) => { const Icon = mannerIcons[id]; return <button key={id} type="button" aria-pressed={manner === id} onClick={() => onSetup({ manner: id })}><Icon size={20} aria-hidden="true" />{label}</button>; })}</Row>
          <Row label="Difficulty" kind="bars">{levels.map((id, index) => <button key={id} type="button" data-on={index <= levels.indexOf(setup.level)} aria-pressed={setup.level === id} onClick={() => onSetup({ level: id })}><i aria-hidden="true" />{levelLabels[id]}</button>)}</Row>
          <Row label="Minutes" kind="line">{lengths.map((id, index) => <button key={id} type="button" data-on={index <= lengths.indexOf(setup.minutes)} aria-pressed={setup.minutes === id} aria-label={`${id} minutes`} onClick={() => onSetup({ minutes: id })}><i aria-hidden="true" />{id}</button>)}</Row>
          <div className="rom-switches">
            <label><span><strong>Follow-up questions</strong>Such as “{example.follow}”</span><input type="checkbox" role="switch" checked={setup.followUps ?? false} onChange={event => onSetup({ followUps: event.target.checked })} /></label>
            <label><span><strong>Tip after each answer</strong>Off feels like the real day</span><input type="checkbox" role="switch" checked={setup.tips} onChange={event => onSetup({ tips: event.target.checked })} /></label>
            {setup.mode !== "written" && <label><span><strong>Save my recording</strong>For Replay. Delete it any time</span><input type="checkbox" role="switch" checked={setup.record ?? false} onChange={event => onSetup({ record: event.target.checked })} /></label>}
          </div>
          <button type="button" className="st-primary" onClick={onStart}><Play size={15} fill="currentColor" aria-hidden="true" /> Start interview</button>
        </section>
      </div>

      <section className="rom-card rom-parts" aria-labelledby="rom-parts-title" data-design-id="rom-parts" data-design-name="Interview parts">
        <header><h3 id="rom-parts-title">Your {setup.minutes} minutes</h3><p>Press a part to skip it</p></header>
        <ol>{job.moments.map(moment => { const time = times.find(item => item.moment.id === moment.id); return <li key={moment.id} style={{ flexGrow: time ? moment.weight : 0 }}><button type="button" aria-pressed={Boolean(time)} onClick={() => togglePart(moment.id)}><i aria-hidden="true" /><strong>{moment.label}</strong>{time ? `${clock(time.start)}, for ${Math.max(1, Math.round(time.length / 60))} min` : "Skipped"}</button></li>; })}</ol>
      </section>
    </div>
  );
}
