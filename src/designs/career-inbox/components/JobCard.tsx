import { useState } from "react";
import { CalendarCheck, Check, ChevronRight, Globe, MapPin } from "lucide-react";
import { Link } from "react-router";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { matchedTo, stageLabel } from "../mail-data";
import type { Conversation, Job, Outcome, Stage } from "../mail.types";
import { StageMenu } from "./StageMenu";

type Props = { item: Conversation; outcome?: Outcome; onChange: (next: Outcome) => void; asking?: boolean };

function CompanyAvatar({ item }: { item: Conversation }) {
  return <span className="ci-tile" aria-hidden="true">{item.logo ? <img src={item.logo} alt="" /> : item.initials}</span>;
}

function JobHead({ item, role, stage }: { item: Conversation; role: string; stage?: Stage }) {
  return (
    <header className="ci-job">
      <div><CompanyAvatar item={item} />{stage ? <b data-stage={stage}>{stageLabel[stage]}</b> : <b data-stage="new">Not saved</b>}</div>
      <h3>{role}</h3>
      <p>{item.company}</p>
    </header>
  );
}

function JobDetails({ job }: { job: Job }) {
  return (
    <ul className="ci-details">
      <li><MapPin size={16} aria-hidden="true" />{job.location}, {job.mode.toLowerCase()}</li>
      {job.applied && <li><CalendarCheck size={16} aria-hidden="true" />Applied {job.applied}</li>}
      {job.source && <li><Globe size={16} aria-hidden="true" />{job.source}</li>}
    </ul>
  );
}

/** Already in Job Applications: show the job, and let an automatic change be corrected. */
function SavedJob({ item, role, job, stage, outcome, onChange }: Props & { role: string; job: Job; stage: Stage }) {
  const byYou = !!outcome?.stage;
  const justSaved = outcome?.settled === "Saved";
  return (
    <section className="ci-card">
      <JobHead item={item} role={role} stage={stage} />
      <JobDetails job={job} />
      {item.move && (
        <div className="ci-auto" role="status">
          <p>{byYou ? "Status set by you" : <><AiIcon size={14} />Automated update from email</>}</p>
          <div>
            {byYou
              ? <button type="button" className="ci-text-button" onClick={() => onChange({ stage: undefined, undone: false })}>Restore</button>
              : <button type="button" className="ci-text-button" onClick={() => onChange({ stage: item.move?.from, undone: true })}>Undo</button>}
            <StageMenu current={stage} onPick={next => onChange(next === item.move?.to ? { stage: undefined, undone: false } : { stage: next, undone: false })} />
          </div>
        </div>
      )}
      {(justSaved || item.candidates) && (
        <div className="ci-auto" role="status">
          <p><Check size={15} aria-hidden="true" />{justSaved ? "Saved to Job Applications" : "Email linked to this job"}</p>
          <div><button type="button" className="ci-text-button" onClick={() => onChange({ settled: undefined })}>{justSaved ? "Undo" : "Change job"}</button></div>
        </div>
      )}
      <div className="ci-actions">
        {(item.kind === "interview" || item.kind === "assessment") && <Link className="ml-button ci-prepare" to="/designs/interview-hub/overview">{item.kind === "interview" ? "Prepare for interview" : "Practise first"}</Link>}
        <Link className="ml-button" to="/designs/job-applications/overview">Open application</Link>
      </div>
    </section>
  );
}

/** Not in Job Applications yet: it is saved only once the person says they applied. */
function NewJob({ item, job, outcome, onChange, asking: startAsking = false }: Props & { job: Job }) {
  const [asking, setAsking] = useState(startAsking);
  const save = () => onChange({ settled: "Saved" });
  if (outcome?.settled === "Dismissed") return (
    <section className="ci-card">
      <JobHead item={item} role={item.role} />
      <div className="ci-auto" role="status"><p>You are not interested in this job</p><div><button type="button" className="ci-text-button" onClick={() => onChange({ settled: undefined })}>Undo</button></div></div>
    </section>
  );
  return (
    <section className="ci-card">
      <JobHead item={item} role={item.role} />
      <JobDetails job={job} />
      {asking
        ? <div className="ci-ask" role="group" aria-label="Did you apply?"><strong>Did you apply?</strong><p>If yes, this job is saved to Job Applications.</p><div className="ci-actions"><button type="button" className="ml-button is-solid" onClick={save}>Yes, save it</button><button type="button" className="ml-button" onClick={() => setAsking(false)}>Not yet</button></div></div>
        : <div className="ci-actions"><button type="button" className="ml-button is-solid" onClick={() => setAsking(true)}>Apply</button><button type="button" className="ml-button" onClick={save}>I already applied</button><button type="button" className="ci-text-button is-quiet" onClick={() => onChange({ settled: "Dismissed" })}>Not interested</button></div>}
    </section>
  );
}

/** The email fits more than one job: link nothing until the person picks one. */
function ChooseJob({ item, outcome, onChange }: Props) {
  const jobs = item.candidates ?? [];
  if (outcome?.settled === "Not linked") return (
    <section className="ci-card">
      <div className="ci-choose"><h3>Not linked to a job</h3><p>You can still reply to this email.</p></div>
      <button type="button" className="ml-button" onClick={() => onChange({ settled: undefined })}>Choose a job</button>
    </section>
  );
  return (
    <section className="ci-card">
      <div className="ci-choose"><h3>Which job is this about?</h3><p>You applied for {jobs.length} jobs here.</p></div>
      <div className="ci-pick">
        {jobs.map(c => (
          <button type="button" className="ci-tap" key={c.id} onClick={() => onChange({ settled: `Matched to ${c.role}` })}>
            <CompanyAvatar item={item} />
            <span className="ci-tap-text">
              <b>{c.role}</b><span>{c.job.location}, {c.job.mode.toLowerCase()}</span><span>Applied {c.job.applied}</span>
              {c.best && <em className="ci-best"><AiIcon size={13} />Best match</em>}
            </span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        ))}
        <button type="button" className="ci-text-button is-quiet" onClick={() => onChange({ settled: "Not linked" })}>{jobs.length === 2 ? "Neither of these" : "None of these"}</button>
      </div>
    </section>
  );
}

/** The third column answers one question: which job does this email belong to? */
export function JobCard(props: Props) {
  const { item, outcome } = props;
  const match = matchedTo(item, outcome);
  const job = match?.job ?? item.job;
  const saved = outcome?.settled === "Saved";
  const stage = outcome?.stage ?? item.stage ?? (match || saved ? "applied" : undefined);
  return (
    <aside className="ml-scroll ci-side" data-kind={item.kind} aria-label="Job for this email">
      {!job ? <ChooseJob {...props} /> : stage
        ? <SavedJob {...props} role={match?.role ?? item.role} job={saved ? { ...job, applied: "today", source: "Recruiter email" } : job} stage={stage} />
        : <NewJob {...props} job={job} />}
    </aside>
  );
}
