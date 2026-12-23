import { CalendarDays, Clock3, Play, Video } from "lucide-react";
import { JobSwitch, PlanSteps } from "./BannerParts";
import { currentStep, daysLabel, initials, levelOf, minutesLeft, planAction, practisedCount } from "./banner-data";
import type { BannerProps } from "./banner-data";

const centre = 150;
const radius = 118;

const point = (angle: number, distance: number) => `${(centre + distance * Math.cos(angle)).toFixed(2)} ${(centre + distance * Math.sin(angle)).toFixed(2)}`;

/** Half-circle gauge with one segment for each required skill. */
function SkillGauge({ skills }: { skills: BannerProps["skills"] }) {
  const gap = 0.1;
  const size = Math.PI / skills.length;
  return (
    <div className="ihb-gauge">
      <svg viewBox="0 0 300 168" aria-hidden="true">
        {Array.from({ length: 41 }, (_, index) => {
          const angle = Math.PI + (Math.PI * index) / 40;
          return <path key={index} className="ihb-tick" d={`M${point(angle, 88)}L${point(angle, index % 5 ? 92 : 96)}`} />;
        })}
        {skills.map((skill, index) => {
          const from = Math.PI + size * index + (index ? gap / 2 : 0);
          const to = Math.PI + size * (index + 1) - (index < skills.length - 1 ? gap / 2 : 0);
          return <path key={skill.name} className="ihb-segment" data-level={levelOf(skill.result)} d={`M${point(from, radius)}A${radius} ${radius} 0 0 1 ${point(to, radius)}`} />;
        })}
      </svg>
      <p><strong>{practisedCount(skills)}<small> of {skills.length}</small></strong>skills practised</p>
    </div>
  );
}

export function GaugeBanner({ job, skills, onJob, onStep }: BannerProps) {
  const next = currentStep(job);
  return (
    <section className="ihb ihb-gauge-banner" aria-labelledby="ihb-title" data-design-id="ih-banner" data-design-name="Next interview, skill gauge" data-design-tokens="--primary --primary-300 --surface-card --success --warning --error">
      <svg className="ihb-rings" viewBox="0 0 600 600" aria-hidden="true">{[90, 150, 210, 270].map(r => <circle key={r} cx="300" cy="300" r={r} />)}</svg>
      <div className="ihb-gauge-left">
        <JobSwitch job={job} onJob={onJob} />
        <div className="ihb-identity">
          <span className="ihb-logo" aria-hidden="true">{initials(job.company)}</span>
          <div><h2 id="ihb-title">{job.round ?? "Shortlisted"}</h2><p>{job.company} · {job.title}</p></div>
        </div>
        <div className="ihb-facts">
          <div className="ihb-days">{job.interview ? <><strong>{job.interview.daysLeft}</strong><span>{daysLabel(job.interview.daysLeft)}</span></> : <span>No interview date yet</span>}</div>
          {job.interview && <ul>
            <li><CalendarDays size={16} aria-hidden="true" /> {job.interview.date}</li>
            <li><Clock3 size={16} aria-hidden="true" /> {job.interview.time}</li>
            <li><Video size={16} aria-hidden="true" /> {job.interview.format}</li>
          </ul>}
        </div>
        <div className="ihb-plan-card">
          <header><h3>Today's plan</h3><span>About {minutesLeft(job)} min left</span></header>
          <PlanSteps job={job} onStep={onStep} />
        </div>
      </div>
      <div className="ihb-gauge-card">
        <h3>Skills for this job</h3>
        <SkillGauge skills={skills} />
        <ul className="ihb-legend">
          {skills.map(skill => <li key={skill.name} data-level={levelOf(skill.result)}><i aria-hidden="true" /><span>{skill.name}</span><b>{skill.result ? skill.result.percent + "%" : "Not tested"}</b></li>)}
        </ul>
        <button type="button" className="ihb-cta" onClick={() => onStep(next)}><Play size={15} fill="currentColor" aria-hidden="true" /> {planAction(job)} today's plan</button>
      </div>
    </section>
  );
}
