import { ArrowRight, ChevronDown, Clock3, ListChecks } from "lucide-react";
import { hubJobs, practiceTypes } from "../../hub-data";
import type { PracticeType } from "../../hub.types";
import { HubArt } from "./HubArt";

export type PracticeChoice = { type: PracticeType; skill: string; jobId: string };

function Pick({ label, value, options, onChange, designId }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; designId: string }) {
  return (
    <span className="ihf-pick" data-design-id={designId}>
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <span aria-hidden="true">{options.find(option => option.value === value)?.label}<ChevronDown size={16} /></span>
    </span>
  );
}

/** One readable sentence instead of a setup form. Choosing a job narrows the skill list to what it needs. */
export function PracticeSentence({ choice, skills, onChange, onStart }: { choice: PracticeChoice; skills: string[]; onChange: (choice: PracticeChoice) => void; onStart: () => void }) {
  const type = practiceTypes.find(item => item.id === choice.type) ?? practiceTypes[0];
  const [amount, time] = type.detail.split(" · ");
  return (
    <section className="ihf-sentence" data-type={choice.type} aria-label="Set up a practice" data-design-id="ihf-sentence" data-design-name="Practice sentence" data-design-tokens="--surface-card --primary">
      <p>
        Practise <Pick label="Skill" designId="ihf-pick-skill" value={choice.skill} options={skills.map(skill => ({ value: skill, label: skill }))} onChange={skill => onChange({ ...choice, skill })} />
        {" "}with <Pick label="Practice type" designId="ihf-pick-type" value={choice.type} options={practiceTypes.map(item => ({ value: item.id, label: item.label.toLowerCase() }))} onChange={value => onChange({ ...choice, type: value as PracticeType })} />
        {" "}for <Pick label="Job" designId="ihf-pick-job" value={choice.jobId} options={[...hubJobs.map(job => ({ value: job.id, label: job.company })), { value: "", label: "any job" }]} onChange={jobId => onChange({ ...choice, jobId })} />
      </p>
      <footer>
        <span><ListChecks size={16} aria-hidden="true" /> {amount}</span>
        <span><Clock3 size={16} aria-hidden="true" /> About {time}</span>
        <button type="button" className="ihf-start" onClick={onStart}>Start practice <ArrowRight size={16} aria-hidden="true" /></button>
      </footer>
    </section>
  );
}

export function TypeCards({ value, onPick }: { value?: PracticeType; onPick: (type: PracticeType) => void }) {
  return (
    <div className="ihf-types" role="group" aria-label="Practice type">
      {practiceTypes.map(type => (
        <button key={type.id} type="button" className="ihf-type" data-type={type.id} aria-pressed={value === undefined ? undefined : value === type.id} onClick={() => onPick(type.id)} data-design-id={`ihf-type-${type.id}`}>
          <HubArt kind={type.id} />
          <strong>{type.label}</strong>
          <span>{type.detail}</span>
        </button>
      ))}
    </div>
  );
}
