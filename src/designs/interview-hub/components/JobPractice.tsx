import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CalendarClock } from "lucide-react";
import { applicationPath } from "../../job-applications/application-data";
import { hubJobs, nextSkillFor } from "../hub-data";
import type { Assessment, SkillSummary } from "../hub.types";
import { TypeIcon } from "./PracticeOverview";

const initials = (company: string) => company.split(/\s+/).slice(0, 2).map(word => word[0]).join("");

export function JobPractice({ assessments, skills, onOpen, onStart }: { assessments: Assessment[]; skills: SkillSummary[]; onOpen: (item: Assessment) => void; onStart: (label: string) => void }) {
  const [jobId, setJobId] = useState(hubJobs[0].id);
  const job = hubJobs.find(item => item.id === jobId) ?? hubJobs[0];
  const practised = job.skills.filter(name => skills.some(skill => skill.name === name));
  const next = nextSkillFor(job, skills);
  const nextResult = skills.find(skill => skill.name === next);
  const open = assessments.filter(item => item.jobId === job.id && item.status !== "completed");

  return (
    <section className="ih-card ih-jobs" aria-labelledby="ih-jobs-title" data-design-id="ih-jobs" data-design-name="Practise for a job" data-design-tokens="--surface-card --primary-300 --primary">
      <header className="ih-card-head">
        <div><h2 id="ih-jobs-title">Practise for a job</h2><p>From your shortlisted and interviewing applications</p></div>
        <Link to={applicationPath} className="ih-text-link">All applications <ArrowRight size={14} aria-hidden="true" /></Link>
      </header>
      <div className="ih-jobs-body">
        <div className="ih-job-list" role="group" aria-label="Choose a job">
          {hubJobs.map(item => (
            <button key={item.id} type="button" className="ih-job" aria-pressed={item.id === job.id} onClick={() => setJobId(item.id)} data-design-id={`ih-job-${item.id}`}>
              <span className="ih-job-logo" aria-hidden="true">{initials(item.company)}</span>
              <span className="ih-job-copy"><strong>{item.title}</strong><span>{item.company}</span></span>
              <span className="ih-job-status" data-status={item.status}>{item.status === "interviewing" ? "Interviewing" : "Shortlisted"}</span>
            </button>
          ))}
        </div>
        <div className="ih-job-detail">
          <div className="ih-job-summary">
            <span className="ih-stage"><CalendarClock size={15} aria-hidden="true" /> {job.stage}</span>
            <span>{practised.length} of {job.skills.length} required skills practised</span>
          </div>
          <ul className="ih-job-skills" aria-label={`Skills required by ${job.company}`}>
            {job.skills.map(name => {
              const result = skills.find(skill => skill.name === name);
              return <li key={name} data-level={result?.level ?? "untested"}>{name}<b>{result ? result.percent + "%" : "Not tested"}</b></li>;
            })}
          </ul>
          <div className="ih-job-next">
            <div>
              <strong>Practise {next} next</strong>
              <span>{nextResult ? `Your lowest score for this job, at ${nextResult.percent}%` : "Required for this job, and you haven't been tested on it yet"}</span>
            </div>
            <button type="button" className="ih-primary" onClick={() => onStart(`${next} practice`)}>Start</button>
          </div>
          {open.length > 0 && <ul className="ih-job-open" aria-label="Unfinished practice for this job">
            {open.slice(0, 2).map(item => (
              <li key={item.id}><TypeIcon type={item.type} size={15} /><span>{item.title}</span>
                <button type="button" className="ih-text-link" aria-label={`${item.status === "ongoing" ? "Resume" : "Start"} ${item.title}`} onClick={() => onOpen(item)}>{item.status === "ongoing" ? "Resume" : "Start"}</button></li>
            ))}
          </ul>}
        </div>
      </div>
    </section>
  );
}
