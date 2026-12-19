import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, ChevronDown, Clock3, Gauge, ListChecks, PenLine, Sparkles, Target, TrendingUp } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { HubHeader, HubNav, InterviewStage, JobSwitcher, ReadinessRing, RecentActivity, RecommendedList, SkillPriorities } from "../components/HubParts";
import { kindLabels, prepJobs } from "../prep-data";
import type { PrepJob } from "../prep-data";
import "./interview-hub.css";

function useNotice() {
  const [notice, setNotice] = useState("");
  useEffect(() => { if (!notice) return; const t = window.setTimeout(() => setNotice(""), 3200); return () => window.clearTimeout(t); }, [notice]);
  return [notice, setNotice] as const;
}

/** Design A: job switcher, then a green readiness hero for the chosen job. */
function ReadinessHero({ job, onStart }: { job: PrepJob; onStart: () => void }) {
  const next = job.recommendations[0];
  return <section className="ih-hero" data-design-id="ih-readiness-hero" data-design-name="Readiness hero" data-design-tokens="--primary --primary-100 --text-inverse --primary-200">
    <div className="ih-hero-main">
      <InterviewStage job={job} />
      <h2>{job.title}</h2>
      <p className="ih-hero-sub">{job.company} · {job.experience} experience</p>
      <ul className="ih-hero-skills" aria-label="Skills in the job description">{job.skills.map(s => <li key={s.name}>{s.name}</li>)}</ul>
      <div className="ih-hero-next">
        <span className="ih-hero-next-label"><AiIcon size={14} /> Recommended next</span>
        <strong>{next.title}</strong>
        <small>{kindLabels[next.kind]} · {next.questions} questions · {next.minutes} min</small>
      </div>
      <div className="ih-hero-actions">
        <button type="button" className="ih-light" onClick={onStart}><Sparkles size={16} /> Start recommended practice</button>
        <button type="button" className="ih-ghost">Customise practice</button>
      </div>
    </div>
    <div className="ih-hero-score">
      <ReadinessRing value={job.readiness} label="Ready" />
      <dl className="ih-hero-stats">
        <div><dt>Change in 30 days</dt><dd>{job.readinessChange > 0 ? `+${job.readinessChange} pts` : "No change"}</dd></div>
        <div><dt>Assessments, this job</dt><dd>{job.assessments}</dd></div>
      </dl>
      <p className="ih-hero-disclaimer">Based on your practice results. It shows preparation, not a guarantee of the interview outcome.</p>
    </div>
    <svg className="ih-hero-art" viewBox="0 0 320 220" aria-hidden="true">
      <circle cx="250" cy="110" r="70" /><circle cx="250" cy="110" r="105" /><circle cx="250" cy="110" r="140" />
    </svg>
  </section>;
}

function DesignA({ job, setJobId, onStart }: { job: PrepJob; setJobId: (id: string) => void; onStart: () => void }) {
  return <>
    <JobSwitcher jobs={prepJobs} value={job.id} onChange={setJobId} />
    <ReadinessHero job={job} onStart={onStart} />
    <div className="ih-grid">
      <SkillPriorities job={job} />
      <div className="ih-side">
        <RecommendedList items={job.recommendations} skipFirst />
        <RecentActivity items={job.activity} />
      </div>
    </div>
  </>;
}

/** Design B: one large next-step coach card leads; readiness and skills sit lower. */
function CoachCard({ job, onStart, setJobId }: { job: PrepJob; onStart: () => void; setJobId: (id: string) => void }) {
  const next = job.recommendations[0];
  return <section className="ih-coach" data-design-id="ih-coach-card" data-design-name="Next best practice" data-design-tokens="--surface-green-soft --primary-300 --primary --border-strong">
    <div className="ih-coach-main">
      <div className="ih-coach-top">
        <span className="ih-coach-badge"><AiIcon size={14} /> Your next best practice</span>
        <label className="ih-job-select">
          <BriefcaseBusiness size={15} aria-hidden="true" />
          <span className="ih-sr">Preparing for</span>
          <select value={job.id} onChange={e => setJobId(e.target.value)} aria-label="Preparing for">
            {prepJobs.map(j => <option key={j.id} value={j.id}>{j.title} · {j.company}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
      </div>
      <h2>{next.title}</h2>
      <p className="ih-coach-why">{job.insight}</p>
      <ul className="ih-coach-meta">
        <li><Target size={15} /> Focus: {next.skill}</li>
        <li><ListChecks size={15} /> {kindLabels[next.kind]} · {next.questions} questions</li>
        <li><Clock3 size={15} /> About {next.minutes} minutes</li>
      </ul>
      <div className="ih-coach-actions">
        <button type="button" className="ih-primary ih-large" onClick={onStart}><PenLine size={17} /> Start this practice <ArrowRight size={16} /></button>
        <button type="button" className="ih-outline ih-large">Choose something else</button>
      </div>
    </div>
    <aside className="ih-coach-side" aria-label="Readiness for this job">
      <ReadinessRing value={job.readiness} size={124} label="Ready" tone="light" />
      <div className="ih-coach-job"><strong>{job.company}</strong><InterviewStage job={job} /></div>
      <p className="ih-hero-disclaimer">Based on practice results, not a guarantee.</p>
    </aside>
  </section>;
}

function StatStrip({ job }: { job: PrepJob }) {
  const weakest = [...job.skills].sort((a, b) => a.score - b.score)[0];
  const stats = [
    { label: "Readiness", value: job.readiness + "%", note: job.readinessChange > 0 ? `+${job.readinessChange} pts in 30 days` : "No change yet", Icon: Gauge, tone: "green" },
    { label: "Assessments", value: String(job.assessments), note: "For this job", Icon: ListChecks, tone: "blue" },
    { label: "Weakest core skill", value: weakest.name, note: weakest.score + "% so far", Icon: Target, tone: "rose" },
    { label: "Best improvement", value: [...job.skills].sort((a, b) => b.change - a.change)[0].name, note: "Last 30 days", Icon: TrendingUp, tone: "violet" },
  ];
  return <div className="ih-stats" data-design-id="ih-stat-strip">
    {stats.map(({ label, value, note, Icon, tone }) => <div className="ih-stat" key={label} data-tone={tone}>
      <span className="ih-stat-icon"><Icon size={17} /></span>
      <div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
    </div>)}
  </div>;
}

function DesignB({ job, setJobId, onStart }: { job: PrepJob; setJobId: (id: string) => void; onStart: () => void }) {
  return <>
    <CoachCard job={job} onStart={onStart} setJobId={setJobId} />
    <StatStrip job={job} />
    <div className="ih-grid">
      <SkillPriorities job={job} />
      <div className="ih-side">
        <RecommendedList items={job.recommendations} title="More practice for this job" skipFirst />
        <RecentActivity items={job.activity} />
      </div>
    </div>
  </>;
}

export function InterviewHubHomePage({ variant = "a" }: { variant?: "a" | "b" }) {
  const [jobId, setJobId] = useState(prepJobs[0].id);
  const [notice, setNotice] = useNotice();
  const job = prepJobs.find(j => j.id === jobId) ?? prepJobs[0];
  const start = () => setNotice("Assessment setup is the next screen we'll design.");
  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-variant={variant} data-design-id="interview-hub-home" data-design-name={`Interview Hub home · Design ${variant.toUpperCase()}`}>
      <HubHeader onStart={start} />
      <HubNav active="overview" />
      {variant === "a" ? <DesignA job={job} setJobId={setJobId} onStart={start} /> : <DesignB job={job} setJobId={setJobId} onStart={start} />}
      {notice && <div className="ih-toast" role="status">{notice}</div>}
    </div>
  </ApplicationLayout>;
}
