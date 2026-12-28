import { Check, Play } from "lucide-react";
import type { Setup, StudioJob } from "../../studio.types";
import { lengths, levelLabels, levelNotes } from "../../studio-data";
import { modeLabels } from "../../boss-data";
import { Interviewer, StyleChoice } from "./Interviewer";
import { Choice, LevelChoice, ModeChoice, MomentRibbon, PageTop } from "./StudioParts";

const toggled = (all: string[], current: string[], id: string) => all.filter(item => (item === id ? !current.includes(id) : current.includes(item)));

export function CustomBuilder({ job, setup, onSetup, onBack, onStart }: { job: StudioJob; setup: Setup; onSetup: (patch: Partial<Setup>) => void; onBack: () => void; onStart: () => void }) {
  const moments = job.moments.filter(moment => setup.momentIds.includes(moment.id));
  const seats = job.seats.filter(seat => setup.seatIds.includes(seat.id));
  const pick = (key: "momentIds" | "seatIds", all: string[], id: string) => { const next = toggled(all, setup[key], id); if (next.length) onSetup({ [key]: next }); };
  return (
    <div className="st">
      <PageTop title="Create your own interview" onBack={onBack} />
      <div className="st-builder">
        <form className="st-card st-form" onSubmit={event => { event.preventDefault(); onStart(); }} data-design-id="st-form" data-design-name="Interview settings">
          <label className="st-field">Role<input value={setup.role} onChange={event => onSetup({ role: event.target.value })} /></label>
          <label className="st-field">Job description <small>Optional</small><textarea rows={3} value={setup.jobAd} placeholder="Paste it here to get questions about this job" onChange={event => onSetup({ jobAd: event.target.value })} /></label>
          <fieldset className="st-checks"><legend>Parts of the interview</legend><div>{job.moments.map(moment => { const on = setup.momentIds.includes(moment.id); return <button key={moment.id} type="button" aria-pressed={on} onClick={() => pick("momentIds", job.moments.map(item => item.id), moment.id)}><i>{on && <Check size={12} strokeWidth={3.5} aria-hidden="true" />}</i>{moment.label}</button>; })}</div></fieldset>
          <fieldset className="st-checks st-people"><legend>Interviewers</legend><div>{job.seats.map(seat => { const on = setup.seatIds.includes(seat.id); return <button key={seat.id} type="button" aria-pressed={on} onClick={() => pick("seatIds", job.seats.map(item => item.id), seat.id)}><Interviewer look={seat.look} /><span><strong>{seat.name}</strong>{seat.job}</span></button>; })}</div></fieldset>
          <StyleChoice />
          <div className="st-row"><LevelChoice value={setup.level} onChange={level => onSetup({ level })} /><Choice label="Minutes" value={setup.minutes} onChange={minutes => onSetup({ minutes })} options={lengths.map(id => ({ id, label: id }))} /></div>
          <div className="st-row"><ModeChoice value={setup.mode} onChange={mode => onSetup({ mode })} /><Choice label="Feedback" value={setup.tips ? "now" : "end"} onChange={value => onSetup({ tips: value === "now" })} options={[{ id: "now", label: "After each answer" }, { id: "end", label: "At the end" }]} /></div>
        </form>
        <aside className="st-plan" aria-labelledby="st-plan-title" data-design-id="st-plan" data-design-name="Interview plan">
          <div className="st-plan-people" data-count={seats.length}>{seats.map(seat => <Interviewer key={seat.id} look={seat.look} />)}</div>
          <h2 id="st-plan-title">{setup.role.trim() || "Your role"}</h2>
          <p>{setup.minutes} minutes · {levelLabels[setup.level]} · {modeLabels[setup.mode]}</p>
          <MomentRibbon moments={moments} minutes={setup.minutes} />
          <p>{levelNotes[setup.level]}. {setup.tips ? "You get feedback after each answer." : "Feedback comes at the end, like a real interview."}</p>
          <button type="button" className="st-primary" onClick={onStart}><Play size={15} fill="currentColor" aria-hidden="true" /> Start interview</button>
        </aside>
      </div>
    </div>
  );
}
