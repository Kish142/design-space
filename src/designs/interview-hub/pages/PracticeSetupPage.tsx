import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, Check, Clock3, FileText, Gauge, History, Lock, Sparkles, UserRound } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { kindLabels, prepJobs, scoreTone } from "../prep-data";
import type { PracticeKind } from "../prep-data";
import { assessmentTypes, difficultyLabels, hubPath } from "../practice-data";
import type { Difficulty } from "../practice-data";
import "./interview-hub.css";
import "./practice.css";

const lengths = [5, 10, 15] as const;
const minutesPer: Record<PracticeKind, number> = { mcq: 1.2, written: 4, mixed: 2.5 };

export function PracticeSetupPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const rec = prepJobs.flatMap(j => j.recommendations.map(r => ({ job: j, r }))).find(x => x.r.id === params.get("rec"));
  const [jobId, setJobId] = useState(rec?.job.id ?? prepJobs[0].id);
  const job = prepJobs.find(j => j.id === jobId);
  const suggested = job ? [...job.skills].sort((a, b) => a.score - b.score).slice(0, 2).map(s => s.name) : [];
  const [skills, setSkills] = useState<string[]>(() => {
    const skill = params.get("skill");
    return skill ? [skill] : rec ? [rec.r.skill] : suggested;
  });
  const [kind, setKind] = useState<PracticeKind>(rec?.r.kind ?? "mixed");
  const [difficulty, setDifficulty] = useState<Difficulty>("adaptive");
  const [length, setLength] = useState<number>(rec ? (lengths.includes(rec.r.questions as 5) ? rec.r.questions : 5) : 5);
  const [context, setContext] = useState({ resume: true, job: true, history: true });
  const [generating, setGenerating] = useState(false);
  const skillPool = job ? job.skills.map(s => s.name) : ["JavaScript", "React", "TypeScript", "System design", "Data structures", "Behavioural"];

  function chooseJob(id: string) {
    setJobId(id);
    const next = prepJobs.find(j => j.id === id);
    setSkills(next ? [...next.skills].sort((a, b) => a.score - b.score).slice(0, 2).map(s => s.name) : ["JavaScript"]);
  }
  function toggleSkill(name: string) { setSkills(old => old.includes(name) ? old.filter(s => s !== name) : [...old, name]); }
  function generate() {
    setGenerating(true);
    window.setTimeout(() => navigate(hubPath("session")), 1400);
  }
  const minutes = Math.round(length * minutesPer[kind]);
  const valid = skills.length > 0;

  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-design-id="ih-setup" data-design-name="Practice setup">
      <Link to={hubPath("overview")} className="ih-back"><ArrowLeft size={16} /> Interview Hub</Link>
      <header className="ih-header">
        <div><h1>Set up your practice</h1><p>We've pre-filled this from your job and past results. Change anything you like.</p></div>
      </header>

      <div className="ps-layout">
        <div className="ps-steps">
          <section className="ps-step" aria-labelledby="ps-job">
            <header><span className="ps-num">1</span><div><h2 id="ps-job">What are you preparing for?</h2><p>Questions are tailored to the job description.</p></div></header>
            <div className="ps-job-grid" role="radiogroup" aria-labelledby="ps-job">
              {prepJobs.map(j => <button key={j.id} type="button" role="radio" aria-checked={jobId === j.id} className="ps-option" onClick={() => chooseJob(j.id)}>
                <span className="ih-job-logo" aria-hidden="true">{j.company.split(/\s+/).map(w => w[0]).join("")}</span>
                <span className="ps-option-copy"><strong>{j.title}</strong><small>{j.company} · {j.status === "interviewing" ? "Interviewing" : "Shortlisted"}</small></span>
                <span className="ps-check" aria-hidden="true"><Check size={14} /></span>
              </button>)}
              <button type="button" role="radio" aria-checked={jobId === "general"} className="ps-option" onClick={() => chooseJob("general")}>
                <span className="ih-job-logo" data-general aria-hidden="true"><Sparkles size={16} /></span>
                <span className="ps-option-copy"><strong>General practice</strong><small>Based on your profile and skills</small></span>
                <span className="ps-check" aria-hidden="true"><Check size={14} /></span>
              </button>
            </div>
          </section>

          <section className="ps-step" aria-labelledby="ps-skills">
            <header><span className="ps-num">2</span><div><h2 id="ps-skills">Which skills should we focus on?</h2><p>Pick one or more. Suggestions are your weakest skills for this job.</p></div></header>
            <div className="ps-chips" role="group" aria-labelledby="ps-skills">
              {skillPool.map(name => { const score = job?.skills.find(s => s.name === name)?.score; return <button key={name} type="button" className="ps-chip" aria-pressed={skills.includes(name)} onClick={() => toggleSkill(name)}>
                {skills.includes(name) && <Check size={14} />}{name}
                {score !== undefined && <span className="ps-chip-score" data-tone={scoreTone(score)}>{score}%</span>}
                {suggested.includes(name) && <span className="ps-suggested"><AiIcon size={11} /> Suggested</span>}
              </button>; })}
            </div>
            {!valid && <p className="ps-error" role="alert">Choose at least one skill to practise.</p>}
          </section>

          <section className="ps-step" aria-labelledby="ps-type">
            <header><span className="ps-num">3</span><div><h2 id="ps-type">How do you want to practise?</h2><p>More formats arrive in later releases.</p></div></header>
            <div className="ps-type-grid" role="radiogroup" aria-labelledby="ps-type">
              {assessmentTypes.map(t => { const locked = Boolean(t.phase); const selected = !locked && kind === t.id; return <button key={t.id} type="button" role="radio" aria-checked={selected} aria-disabled={locked} disabled={locked} className="ps-type" onClick={() => setKind(t.id as PracticeKind)}>
                <span className="ps-type-head"><strong>{t.label}</strong>{locked ? <span className="ps-phase"><Lock size={11} /> {t.phase === "V2" ? "Coming soon" : "Planned"}</span> : <span className="ps-check" aria-hidden="true"><Check size={14} /></span>}</span>
                <small>{t.description}</small>
                {t.id === "mixed" && <span className="ps-recommended">Recommended</span>}
              </button>; })}
            </div>
          </section>

          <section className="ps-step ps-step-row" aria-label="Difficulty and length">
            <div>
              <header><span className="ps-num">4</span><div><h2 id="ps-level">Difficulty</h2><p>Adaptive adjusts as you answer.</p></div></header>
              <div className="ps-segment" role="radiogroup" aria-labelledby="ps-level">
                {(Object.keys(difficultyLabels) as Difficulty[]).map(d => <button key={d} type="button" role="radio" aria-checked={difficulty === d} onClick={() => setDifficulty(d)}>{d === "adaptive" && <Gauge size={14} />}{difficultyLabels[d]}</button>)}
              </div>
            </div>
            <div>
              <header><span className="ps-num">5</span><div><h2 id="ps-length">Number of questions</h2><p>You can stop any time and keep your results.</p></div></header>
              <div className="ps-segment" role="radiogroup" aria-labelledby="ps-length">
                {lengths.map(n => <button key={n} type="button" role="radio" aria-checked={length === n} onClick={() => setLength(n)}>{n} questions</button>)}
              </div>
            </div>
          </section>
        </div>

        <aside className="ps-summary" aria-label="Assessment summary" data-design-id="ih-setup-summary">
          <div className="ps-summary-head">
            <span className="ih-coach-badge"><AiIcon size={13} /> Your assessment</span>
            <h2>{skills.length ? skills.join(" and ") : "Choose a skill"}</h2>
            <p>{job ? `${job.title} · ${job.company}` : "General practice"}</p>
          </div>
          <dl className="ps-summary-list">
            <div><dt>Format</dt><dd>{kindLabels[kind]}</dd></div>
            <div><dt>Difficulty</dt><dd>{difficultyLabels[difficulty]}</dd></div>
            <div><dt>Questions</dt><dd>{length}</dd></div>
            <div><dt>Estimated time</dt><dd><Clock3 size={14} /> About {minutes} min</dd></div>
          </dl>
          <fieldset className="ps-context">
            <legend>What ResKit can use</legend>
            {([["resume", "Resume and profile", UserRound], ["job", "Job description", FileText], ["history", "Past practice results", History]] as const).map(([key, label, Icon]) => <label key={key}>
              <input type="checkbox" checked={context[key]} disabled={key === "job" && !job} onChange={() => setContext(c => ({ ...c, [key]: !c[key] }))} />
              <Icon size={15} aria-hidden="true" /><span>{label}</span>
            </label>)}
            <small>Used only to tailor your questions. You can change this any time.</small>
          </fieldset>
          <button type="button" className="ih-primary ih-large ps-generate" disabled={!valid || generating} onClick={generate}>
            {generating ? <><span className="ps-spinner" aria-hidden="true" /> Generating your questions…</> : <><Sparkles size={17} /> Generate assessment</>}
          </button>
          <p className="ps-foot">Feedback appears after each written answer, so you learn as you go.</p>
        </aside>
      </div>
    </div>
  </ApplicationLayout>;
}
