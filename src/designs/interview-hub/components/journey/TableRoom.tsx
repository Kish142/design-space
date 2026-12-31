import { useState } from "react";
import { Check, Clock3, Flame, Mic, PenLine, Play, Plus, Shuffle, Sparkles, Sun, Target, Video } from "lucide-react";
import type { FaceStyle, Person } from "../../journey.types";
import { manners, settings } from "../../journey-data";
import { modeLabels } from "../../boss-data";
import type { CharacterAction, Setup, StudioJob } from "../../studio.types";
import { lengths, levelLabels } from "../../studio-data";
import { VoiceWave } from "../boss/BossArt";
import { InterviewerArt } from "../home/InterviewerArt";
import { Portrait } from "../studio/Portrait";
import { Choice, LevelChoice, ModeChoice } from "../studio/StudioParts";
import { AfterAnswer, CharacterCards, Reactions } from "./CharacterParts";
import { cartoons, isAi, isCharacter } from "./face-data";
import { focusOf, mannerAction, mannerMood, presets } from "./table-data";
import "./table-room.css";

const styles: { id: FaceStyle; label: string }[] = [{ id: "professional", label: "Professional" }, { id: "cartoon", label: "Cartoon" }, { id: "initials", label: "Initials" }, { id: "voice", label: "Voice only" }];
const characterStyles: typeof styles = [{ id: "three", label: "3D characters" }, ...styles];
const presetIcons = { warm: Sun, real: Target, stress: Flame };
const modeIcons = { video: Video, voice: Mic, written: PenLine };
const initials = (name: string) => name.replace("Dr ", "").split(" ").map(part => part[0]).join("");
const firstName = (name: string) => name.replace("Dr ", "").split(" ")[0];

const letters = (person: Person) => isAi(person.look) ? person.name.slice(0, 2) : initials(person.name);

/** A person with no background, so they can sit in the room. */
function Sitter({ person, style, action }: { person: Person; style: FaceStyle; action?: CharacterAction }) {
  if (style === "three" || style === "professional" || (style === "cartoon" && isAi(person.look))) return <Portrait look={person.look} bare action={action} />;
  if (style === "cartoon" && !isAi(person.look)) return <InterviewerArt look={cartoons[person.look]} />;
  return <div className="tbl-orb" data-tone={focusOf[person.id]?.tone}>{style === "voice" ? <VoiceWave /> : letters(person)}</div>;
}

export function TableRoom({ characters = false, general = false, job, people, setup, style, onStyle, onSetup, onStart }: { characters?: boolean; /** True for a job picked on Explore, which can be any profession. */ general?: boolean; job: StudioJob; people: Person[]; setup: Setup; style: FaceStyle; onStyle: (style: FaceStyle) => void; onSetup: (patch: Partial<Setup>) => void; onStart: () => void }) {
  const [played, setPlayed] = useState<CharacterAction>("speaking");
  const [group, setGroup] = useState<"people" | "ai">("people");
  const groups = { people: people.filter(person => !isAi(person.look)), ai: people.filter(person => isAi(person.look)) };
  // Design R has one control: the style you choose also decides who you can pick from.
  const shownPeople = characters ? groups[style === "three" ? "ai" : "people"] : groups[group];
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
  /** Two people and one AI character, so the panel is always mixed. */
  const surprise = () => {
    const pick = (list: Person[], count: number) => [...list].sort(() => Math.random() - 0.5).slice(0, count).map(person => person.id);
    onSetup({ seatIds: characters ? pick(shownPeople, 3) : [...pick(groups.people, 2), ...pick(groups.ai, 1)] });
  };
  const applyPreset = (preset: (typeof presets)[number]) => {
    const ids = [setup.seatIds[0], ...(characters ? shownPeople : groups.people).map(person => person.id).filter(id => id !== setup.seatIds[0])].slice(0, preset.people);
    onSetup({ ...preset.setup, seatIds: ids });
  };
  const active = presets.find(preset => Object.entries(preset.setup).every(([key, value]) => setup[key as keyof Setup] === value) && preset.people === panel.length);

  return (
    <div className="tbl" data-characters={characters}>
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
            {person ? <><div className="tbl-sitter"><Sitter person={person} style={shown} action={index === 1 ? played : mannerAction[manner]} /></div><p className="tbl-plate" data-tone={focusOf[person.id]?.tone}><strong>{person.name}</strong>{person.job}</p></>
              : <><div className="tbl-chair" aria-hidden="true"><svg viewBox="0 0 120 130"><path d="M26 14h68a10 10 0 0 1 10 10v66H16V24a10 10 0 0 1 10-10z" /><path d="M8 92h104v16H8zM22 108h8v20h-8zM90 108h8v20h-8z" /></svg><Plus size={22} /></div><p className="tbl-plate" data-empty="true"><strong>Empty chair</strong>Invite someone below</p></>}
          </li>)}
        </ul>
        <div className="tbl-table" aria-hidden="true">
          <span className="tbl-note"><ModeIcon size={15} /> You · {modeLabels[setup.mode]}</span>
          <span className="tbl-mug" />
          <span className="tbl-note"><Clock3 size={15} /> {setup.minutes} min · {levelLabels[setup.level]}</span>
        </div>
      </section>

      {characters && shown !== "voice" && shown !== "initials" && isCharacter(lead.look) && <Reactions name={lead.name} value={played} onChange={setPlayed} />}

      <section aria-labelledby="tbl-guests" data-design-id="tbl-guests" data-design-name="Interviewers">
        <header className="tbl-head"><h2 id="tbl-guests">Who sits at your table?</h2>{characters && <Choice<FaceStyle> label="Type of interviewer" value={style} onChange={onStyle} options={characterStyles} />}<button type="button" className="tbl-shuffle" onClick={surprise}><Shuffle size={15} aria-hidden="true" /> {characters ? "Pick three for me" : "Mix a panel"}</button></header>
        {!characters && <div className="tbl-cast">
          <div role="group" aria-label="Type of interviewer">
            {(["people", "ai"] as const).map(id => { const count = panel.filter(person => groups[id].includes(person)).length; return <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>{id === "people" ? "People" : "AI characters"} <span>{groups[id].length}</span>{count > 0 && <em>{count} at the table</em>}</button>; })}
          </div>
          <Choice<FaceStyle> label="How they look" value={style} onChange={onStyle} options={styles} />
        </div>}
        {characters && style === "three" ? <CharacterCards people={shownPeople} seatIds={setup.seatIds} onToggle={toggle} /> : <ul className="tbl-guests" data-cast={characters ? "people" : group}>
          {shownPeople.map(person => { const on = setup.seatIds.includes(person.id); const focus = focusOf[person.id]; return <li key={person.id}><button type="button" data-tone={focus?.tone} aria-pressed={on} onClick={() => toggle(person.id)}>
            <span className="tbl-avatar"><Sitter person={person} style={style} /></span>
            <strong>{person.name}</strong><span>{person.job}</span><em>{focus?.tag}</em>
            <b aria-hidden="true">{on ? <Check size={14} strokeWidth={3.5} /> : <Plus size={14} strokeWidth={3} />}</b>
          </button></li>; })}
        </ul>}
        <p className="tbl-small">{characters && style === "three" ? "These characters are AI, not real people. Point at one to see what it asks." : !characters && group === "ai" ? "Each character has its own way of asking." : "These people are fictional, and AI plays every one of them."} {characters ? "Up to three can sit at once." : "Mix both, up to three at once."}</p>
      </section>

      <div className="tbl-options">
        <fieldset className="tbl-card" data-design-id="tbl-manner" data-design-name="Manner"><legend>How should they behave?</legend><div className="tbl-manners">{manners.map(item => <button key={item.id} type="button" data-tone={mannerMood[item.id]} aria-pressed={manner === item.id} onClick={() => onSetup({ manner: item.id })}><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
        <fieldset className="tbl-card" data-design-id="tbl-place" data-design-name="Place"><legend>Where are you meeting?</legend><div className="tbl-places">{settings.map(item => <button key={item.id} type="button" data-place={item.id} aria-pressed={setting === item.id} onClick={() => onSetup({ setting: item.id, ...(item.id === "phone" ? { mode: "voice" as const } : {}) })}><i aria-hidden="true" /><strong>{item.label}</strong>{item.note}</button>)}</div></fieldset>
        {characters ? <AfterAnswer jobId={general ? "general" : job.id} name={firstName(lead.name)} followUps={setup.followUps ?? false} tips={setup.tips} onSetup={onSetup} /> : <div className="tbl-card tbl-switches" data-design-id="tbl-extras" data-design-name="Extras">
          <label><input type="checkbox" checked={setup.followUps ?? false} onChange={event => onSetup({ followUps: event.target.checked })} /><span><strong>Adaptive follow-ups</strong>They question what you said</span></label>
          <label><input type="checkbox" checked={setup.tips} onChange={event => onSetup({ tips: event.target.checked })} /><span><strong>Tips after each answer</strong>Off feels like the real day</span></label>
        </div>}
      </div>

      <div className="tbl-start" data-mood={mannerMood[manner]}>
        <ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} />
        <LevelChoice value={setup.level} onChange={level => onSetup({ level })} />
        <Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.map(id => ({ id, label: id }))} />
        <button type="button" className="st-primary" onClick={onStart}>{active ? <Sparkles size={15} aria-hidden="true" /> : <Play size={15} fill="currentColor" aria-hidden="true" />} Enter the {general ? "" : job.id === "nurse" ? "clinical " : "technical "}interview</button>
      </div>
    </div>
  );
}
