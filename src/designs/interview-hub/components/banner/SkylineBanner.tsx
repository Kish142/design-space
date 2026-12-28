import { CalendarClock, Play } from "lucide-react";
import { JobSwitch, PlanSteps } from "./BannerParts";
import { currentStep, levelOf, minutesLeft, planAction, practisedCount } from "./banner-data";
import type { BannerProps } from "./banner-data";

const half = 35;
const depth = 17;
const rise = 13;

/** One isometric tower. Its height is the skill's score, and an untested skill is an empty outline. */
function Tower({ x, y, skill }: { x: number; y: number; skill: BannerProps["skills"][number] }) {
  const height = skill.result ? 24 + skill.result.percent * 1.25 : 46;
  const top = y - height;
  return (
    <g data-level={levelOf(skill.result)} className="ihb-tower">
      <ellipse cx={x + 10} cy={y + 8} rx={half + 16} ry={depth + 6} className="ihb-tower-shadow" />
      <path className="ihb-face-left" d={`M${x - half} ${top}L${x} ${top + depth}V${y + depth}L${x - half} ${y}Z`} />
      <path className="ihb-face-right" d={`M${x + half} ${top}L${x} ${top + depth}V${y + depth}L${x + half} ${y}Z`} />
      <path className="ihb-face-top" d={`M${x} ${top - depth}L${x + half} ${top}L${x} ${top + depth}L${x - half} ${top}Z`} />
      {skill.result && Array.from({ length: Math.floor((height - 14) / 18) }, (_, index) => {
        const lineY = top + 18 * (index + 1);
        return <path key={index} className="ihb-tower-line" d={`M${x - half} ${lineY}L${x} ${lineY + depth}L${x + half} ${lineY}`} />;
      })}
      <text x={x} y={top - depth - 10} className="ihb-tower-score">{skill.result ? skill.result.percent + "%" : "Not tested"}</text>
      <text x={x} y={y + depth + 20} className="ihb-tower-name">{skill.name}</text>
    </g>
  );
}

function Skyline({ skills }: { skills: BannerProps["skills"] }) {
  const width = 540;
  const spacing = Math.min(126, 490 / skills.length);
  const start = (width - (skills.length - 1) * spacing) / 2;
  const base = 232 + ((skills.length - 1) * rise) / 2;
  const description = skills.map(skill => `${skill.name}: ${skill.result ? skill.result.percent + "%" : "not tested"}`).join(", ");
  return (
    <svg className="ihb-skyline" viewBox={`0 0 ${width} 310`} role="img" aria-label={`Required skills. ${description}`}>
      <g className="ihb-ground" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => <path key={index} d={`M${-60 + index * 80} 310L${220 + index * 80} 170M${-60 + index * 80} 170L${220 + index * 80} 310`} />)}
      </g>
      {skills.map((skill, index) => ({ skill, index })).reverse().map(({ skill, index }) => <Tower key={skill.name} x={start + index * spacing} y={base - index * rise} skill={skill} />)}
    </svg>
  );
}

export function SkylineBanner({ job, skills, onJob, onStep }: BannerProps) {
  const next = currentStep(job);
  return (
    <section className="ihb ihb-skyline-banner" aria-labelledby="ihb-title" data-design-id="ih-banner" data-design-name="Next interview, skill skyline" data-design-tokens="--primary --primary-100 --accent-yellow --text-inverse">
      <JobSwitch job={job} onJob={onJob} />
      <div className="ihb-skyline-main">
        <div className="ihb-copy">
          {job.interview
            ? <p className="ihb-count"><strong>{job.interview.daysLeft}</strong> {job.interview.daysLeft === 1 ? "day" : "days"} to your interview</p>
            : <p className="ihb-count">You're shortlisted</p>}
          <h2 id="ihb-title">{job.round ? `${job.round} at` : "Get ready for"} {job.company}</h2>
          <p className="ihb-role">{job.title}</p>
          <p className="ihb-date"><CalendarClock size={16} aria-hidden="true" /> {job.interview ? `${job.interview.date}, ${job.interview.time} · ${job.interview.format}` : "Interview date not set yet"}</p>
          <button type="button" className="ihb-cta" onClick={() => onStep(next)}><Play size={15} fill="currentColor" aria-hidden="true" /> {planAction(job)} today's plan</button>
        </div>
        <Skyline skills={skills} />
      </div>
      <div className="ihb-dock">
        <div className="ihb-dock-title"><strong>Today's plan</strong><span>About {minutesLeft(job)} min left</span><span>{practisedCount(skills)} of {skills.length} skills practised</span></div>
        <PlanSteps job={job} onStep={onStep} />
      </div>
    </section>
  );
}
