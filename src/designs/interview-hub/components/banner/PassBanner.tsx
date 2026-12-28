import { Check, Flag, Play } from "lucide-react";
import { JobSwitch, PlanSteps } from "./BannerParts";
import { currentStep, daysLabel, initials, levelOf, minutesLeft, planAction, practisedCount } from "./banner-data";
import type { BannerProps } from "./banner-data";

/** An interview pass: the route runs through every required skill and ends at the interview. */
export function PassBanner({ job, skills, onJob, onStep }: BannerProps) {
  const next = currentStep(job);
  const route = [...skills].reverse();
  const details = job.interview
    ? [["Date", job.interview.date], ["Time", job.interview.time], ["Format", job.interview.format]]
    : [["Status", "Shortlisted"], ["Interview date", "Not set yet"]];
  return (
    <section className="ihb ihb-pass-banner" aria-labelledby="ihb-title" data-design-id="ih-banner" data-design-name="Next interview, interview pass" data-design-tokens="--primary --surface-warm-ivory --border-warm-ivory --accent-yellow">
      <div className="ihb-pass">
        <div className="ihb-pass-main">
          <div className="ihb-pass-head">
            <span className="ihb-logo" aria-hidden="true">{initials(job.company)}</span>
            <div><h2 id="ihb-title">{job.company}</h2><p>{job.title}{job.round && ` · ${job.round}`}</p></div>
            <JobSwitch job={job} onJob={onJob} />
          </div>
          <dl className="ihb-pass-details">{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <ol className="ihb-route" aria-label="Required skills">
            {route.map(skill => (
              <li key={skill.name} data-level={levelOf(skill.result)}>
                <span className="ihb-stop" aria-hidden="true">{skill.result && <Check size={13} strokeWidth={3} />}</span>
                <strong>{skill.name}</strong><span>{skill.result ? skill.result.percent + "%" : "Not tested"}</span>
              </li>
            ))}
            <li className="ihb-route-end" aria-hidden="true"><span className="ihb-stop"><Flag size={16} fill="currentColor" /></span><strong>Interview</strong></li>
          </ol>
        </div>
        <div className="ihb-stub">
          {job.interview ? <p className="ihb-stub-days"><strong>{job.interview.daysLeft}</strong>{daysLabel(job.interview.daysLeft)}</p> : <p className="ihb-stub-open">Use the time to get ahead</p>}
          <p>{practisedCount(skills)} of {skills.length} skills practised</p>
          <button type="button" className="ihb-cta" onClick={() => onStep(next)}><Play size={15} fill="currentColor" aria-hidden="true" /> {planAction(job)} plan</button>
        </div>
      </div>
      <div className="ihb-pass-plan">
        <header><h3>Today's plan</h3><span>About {minutesLeft(job)} min left</span></header>
        <PlanSteps job={job} onStep={onStep} />
      </div>
    </section>
  );
}
