import type { AnswerMode } from "../../boss.types";
import { Mic, PenLine, Video } from "lucide-react";
import { modeLabels } from "../../boss-data";

const modes = [["video", Video], ["voice", Mic], ["written", PenLine]] as const;

export function ModePicker({ value, onChange }: { value: AnswerMode; onChange: (mode: AnswerMode) => void }) {
  return <div className="boss-modes" role="group" aria-label="How you want to answer">{modes.map(([id, Icon]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}><Icon size={15} aria-hidden="true" /> {modeLabels[id]}</button>)}</div>;
}

