import type { ReactNode } from "react";
import { ArrowLeft, Mic, PenLine, Video } from "lucide-react";
import type { AnswerMode } from "../../boss.types";
import { clock, modeLabels } from "../../boss-data";
import type { Level, Moment } from "../../studio.types";
import { levelLabels, levels, ratingTone, schedule } from "../../studio-data";

export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: ReactNode }[]; onChange: (value: T) => void }) {
  return <fieldset className="st-choice"><legend>{label}</legend><div>{options.map(option => <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</button>)}</div></fieldset>;
}

const modeIcons = { video: Video, voice: Mic, written: PenLine };
export function ModeChoice({ value, onChange }: { value: AnswerMode; onChange: (mode: AnswerMode) => void }) {
  return <Choice label="Answer by" value={value} onChange={onChange} options={(Object.keys(modeIcons) as AnswerMode[]).map(id => { const Icon = modeIcons[id]; return { id, label: <><Icon size={15} aria-hidden="true" /> {modeLabels[id]}</> }; })} />;
}
export function LevelChoice({ value, onChange }: { value: Level; onChange: (level: Level) => void }) {
  return <Choice label="Difficulty" value={value} onChange={onChange} options={levels.map(id => ({ id, label: levelLabels[id] }))} />;
}

export function Rating({ value, size = "md" }: { value: number; size?: "sm" | "md" | "lg" }) {
  return <span className="st-rating" data-size={size} data-tone={ratingTone(value)}><b>{value.toFixed(1)}</b><small>/ 5</small></span>;
}

export function PageTop({ title, note, onBack, children }: { title: string; note?: string; onBack: () => void; children?: ReactNode }) {
  return <header className="st-pagetop"><button type="button" className="st-back" onClick={onBack} aria-label="Back to Interview Hub"><ArrowLeft size={18} aria-hidden="true" /></button><div><h1>{title}</h1>{note && <p>{note}</p>}</div>{children}</header>;
}

/** The interview drawn as one line of time. Each part is as wide as it is long. */
export function MomentRibbon({ moments, minutes, current, rated = false, onPick }: { moments: Moment[]; minutes: number; current?: string; rated?: boolean; onPick?: (id: string) => void }) {
  const at = moments.findIndex(moment => moment.id === current);
  return (
    <ol className="st-ribbon" aria-label="Key moments">
      {schedule(moments, minutes).map(({ moment, start }, index) => {
        const inner = <><i aria-hidden="true" /><strong>{moment.label}</strong><span>{clock(start)}{rated && <b>{moment.rating.toFixed(1)}</b>}</span></>;
        const state = rated ? undefined : index < at ? "done" : index === at ? "now" : "later";
        return <li key={moment.id} style={{ flexGrow: moment.weight }} data-tone={rated ? ratingTone(moment.rating) : undefined} data-state={state}>{onPick ? <button type="button" aria-pressed={moment.id === current} onClick={() => onPick(moment.id)}>{inner}</button> : <div aria-current={state === "now" ? "step" : undefined}>{inner}</div>}</li>;
      })}
    </ol>
  );
}
