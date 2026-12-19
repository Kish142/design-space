import { Link } from "react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarClock, CircleCheck, Clock3, FileQuestion, ListChecks, Minus, NotebookPen, PenLine } from "lucide-react";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { hubSections, importanceLabels, kindLabels, scoreTone } from "../prep-data";
import { hubPath } from "../practice-data";
import type { Activity, PracticeKind, PrepJob, Recommendation, SkillScore } from "../prep-data";


export function HubHeader({ title = "Interview Hub", description = "Practise for the jobs you're applying to, and see exactly where to improve." }: { title?: string; description?: string }) {
  return <header className="ih-header" data-design-id="ih-header" data-design-name="Interview Hub header">
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    <div className="ih-header-actions">
      <Link to="/designs/ask-ai/new" className="ih-outline" data-design-id="ih-ask"><AiIcon size={15} /> Ask ResKit</Link>
      <Link to={hubPath("setup")} className="ih-primary" data-design-id="ih-start" data-design-tokens="--primary --text-inverse"><PenLine size={16} /> Start practice</Link>
    </div>
  </header>;
}

export function HubNav({ active }: { active: (typeof hubSections)[number]["id"] }) {
  return <nav className="ih-nav" aria-label="Interview Hub sections" data-design-id="ih-nav" data-design-tokens="--surface-card --border-default --primary-300 --primary">
    {hubSections.map(section => <Link key={section.id} to={hubPath(section.id)} aria-current={active === section.id ? "page" : undefined}>{section.label}</Link>)}
  </nav>;
}

export function JobSwitcher({ jobs, value, onChange }: { jobs: PrepJob[]; value: string; onChange: (id: string) => void }) {
  return <section className="ih-jobs" aria-labelledby="ih-jobs-title" data-design-id="ih-job-switcher" data-design-name="Job switcher">
    <div className="ih-jobs-head">
      <h2 id="ih-jobs-title">Preparing for</h2>
      <span>From Job Applications · shortlisted and interviewing</span>
    </div>
    <div className="ih-job-list" role="radiogroup" aria-labelledby="ih-jobs-title">
      {jobs.map(job => <button key={job.id} type="button" role="radio" aria-checked={value === job.id} className="ih-job" onClick={() => onChange(job.id)} data-design-id={`ih-job-${job.id}`} data-design-tokens="--surface-card --secondary-400 --primary">
        <span className="ih-job-logo" aria-hidden="true">{job.company.split(/\s+/).slice(0, 2).map(w => w[0]).join("")}</span>
        <span className="ih-job-copy">
          <strong>{job.title}</strong>
          <small>{job.company}</small>
        </span>
        <span className="ih-job-status" data-status={job.status}>{job.status === "interviewing" ? "Interviewing" : "Shortlisted"}</span>
      </button>)}
      <button type="button" className="ih-job ih-job-general" data-design-id="ih-job-general"><span className="ih-job-copy"><strong>General practice</strong><small>Not linked to a job</small></span></button>
    </div>
  </section>;
}

export function ReadinessRing({ value, size = 148, label = "Readiness", tone = "dark" }: { value: number; size?: number; label?: string; tone?: "dark" | "light" }) {
  const stroke = size > 120 ? 12 : 9, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return <div className="ih-ring" data-tone={tone} style={{ width: size, height: size }} role="img" aria-label={`${label} ${value}%`} data-design-id="ih-readiness-ring">
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} className="ih-ring-track" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} className="ih-ring-value" strokeWidth={stroke} strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
    <div className="ih-ring-copy"><strong>{value}<small>%</small></strong><span>{label}</span></div>
  </div>;
}

function Trend({ change }: { change: number }) {
  if (change > 0) return <span className="ih-trend" data-dir="up" title={`Up ${change} points in 30 days`}><ArrowUpRight size={14} />{change}</span>;
  if (change < 0) return <span className="ih-trend" data-dir="down" title={`Down ${-change} points in 30 days`}><ArrowDownRight size={14} />{-change}</span>;
  return <span className="ih-trend" data-dir="flat" title="No change in 30 days"><Minus size={14} />0</span>;
}

export function SkillPriorities({ job, compact = false }: { job: PrepJob; compact?: boolean }) {
  const skills = [...job.skills].sort((a, b) => a.score - b.score);
  return <section className="ih-card ih-skills" data-design-id="ih-skill-priorities" data-design-name="Skill priorities">
    <header className="ih-card-head">
      <div><h2>Skill priorities for this job</h2><p>Ordered by where practice will help most. Sample scores.</p></div>
    </header>
    <ul className="ih-skill-list">
      {skills.map((skill: SkillScore) => <li key={skill.name} className="ih-skill" data-tone={scoreTone(skill.score)}>
        <div className="ih-skill-name"><strong>{skill.name}</strong><span className="ih-importance" data-importance={skill.importance}>{importanceLabels[skill.importance]}</span></div>
        <div className="ih-bar" aria-hidden="true"><i style={{ width: skill.score + "%" }} /></div>
        <span className="ih-skill-score">{skill.score}%</span>
        <Trend change={skill.change} />
        {!compact && <Link to={hubPath("setup") + "?skill=" + encodeURIComponent(skill.name)} className="ih-text-link">Practise <ArrowRight size={14} /></Link>}
      </li>)}
    </ul>
    {!compact && <div className="ih-insight" data-design-id="ih-ai-insight" data-design-tokens="--info-300 --info-100 --info-200">
      <span className="ih-insight-icon"><AiIcon size={16} /></span>
      <div><strong>ResKit recommends</strong><p>{job.insight}</p></div>
    </div>}
  </section>;
}

const kindIcons: Record<PracticeKind, typeof ListChecks> = { mcq: ListChecks, written: PenLine, mixed: FileQuestion };

export function RecommendedList({ items, title = "Recommended next", skipFirst = false }: { items: Recommendation[]; title?: string; skipFirst?: boolean }) {
  const list = skipFirst ? items.slice(1) : items;
  return <section className="ih-card" data-design-id="ih-recommended" data-design-name="Recommended practice">
    <header className="ih-card-head"><div><h2>{title}</h2><p>Generated from the job description and your results.</p></div></header>
    {list.length ? <ul className="ih-rec-list">
      {list.map(item => { const Icon = kindIcons[item.kind]; return <li key={item.id}>
        <span className="ih-rec-icon" data-kind={item.kind}><Icon size={17} /></span>
        <div className="ih-rec-copy">
          <strong>{item.title}</strong>
          <small>{kindLabels[item.kind]} · {item.questions} questions · <Clock3 size={12} /> {item.minutes} min</small>
          <span className="ih-rec-reason">{item.reason}</span>
        </div>
        <Link to={hubPath("setup") + "?rec=" + item.id} className="ih-outline ih-compact">Start</Link>
      </li>; })}
    </ul> : <p className="ih-muted">You're up to date. New suggestions appear after your next assessment.</p>}
  </section>;
}

export function RecentActivity({ items }: { items: Activity[] }) {
  return <section className="ih-card" data-design-id="ih-recent" data-design-name="Recent activity">
    <header className="ih-card-head"><div><h2>Recent activity</h2></div><Link to={hubPath("assessments")} className="ih-text-link">View all <ArrowRight size={14} /></Link></header>
    <ul className="ih-activity">
      {items.map(item => <li key={item.id}>
        <span className="ih-activity-icon">{item.score >= 75 ? <CircleCheck size={16} /> : <NotebookPen size={16} />}</span>
        <div><strong>{item.title}</strong><small>{kindLabels[item.kind]} · {item.date}</small></div>
        <span className="ih-score-chip" data-tone={scoreTone(item.score)}>{item.score}%</span>
      </li>)}
    </ul>
  </section>;
}

export function InterviewStage({ job }: { job: PrepJob }) {
  return <span className="ih-stage"><CalendarClock size={14} /> {job.stage}</span>;
}
