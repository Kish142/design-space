import { Link } from "react-router";
import { ArrowRight, ArrowUpRight, Check, Clock3, History, ListChecks, RotateCcw, SkipForward, Target, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { ReadinessRing } from "../components/HubParts";
import { scoreTone } from "../prep-data";
import { hubPath, sampleAssessment } from "../practice-data";
import "./interview-hub.css";
import "./practice.css";

/** Sample outcome for the demo session: Q1 correct, Q2 68, Q3 correct, Q4 74, Q5 wrong. */
const outcomes = [
  { result: "correct" as const, score: 100 },
  { result: "written" as const, score: 68 },
  { result: "correct" as const, score: 100 },
  { result: "written" as const, score: 74 },
  { result: "wrong" as const, score: 0 },
];
const skillResults = [
  { name: "System design", before: 35, after: 46 },
  { name: "TypeScript", before: 65, after: 68 },
  { name: "Next.js", before: 70, after: 64 },
];

export function AssessmentResultsPage() {
  const total = Math.round(outcomes.reduce((s, o) => s + o.score, 0) / outcomes.length);
  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-design-id="ih-results" data-design-name="Assessment results">
      <section className="rs-hero" data-design-id="ih-results-hero">
        <ReadinessRing value={total} size={150} label="Overall" />
        <div className="rs-hero-copy">
          <span className="ih-stage"><Check size={14} /> Assessment complete</span>
          <h1>Nice progress on system design</h1>
          <p>{sampleAssessment.title} · {sampleAssessment.job}</p>
          <ul className="rs-hero-stats">
            <li><ListChecks size={16} /> 5 of 5 answered</li>
            <li><Clock3 size={16} /> 18 minutes</li>
            <li><ArrowUpRight size={16} /> Readiness 68% → 71%</li>
          </ul>
        </div>
        <div className="rs-hero-actions">
          <Link to={hubPath("setup") + "?skill=System%20design"} className="ih-light"><Target size={16} /> Practise weak areas</Link>
          <Link to={hubPath("overview")} className="ih-ghost">Back to Interview Hub</Link>
        </div>
      </section>

      <div className="ih-grid">
        <section className="ih-card" aria-labelledby="rs-q">
          <header className="ih-card-head"><div><h2 id="rs-q">Question by question</h2><p>Open a question to review the explanation or feedback.</p></div></header>
          <ol className="rs-questions">
            {sampleAssessment.questions.map((q, i) => { const o = outcomes[i]; return <li key={q.id}>
              <span className="rs-q-icon" data-result={o.result}>{o.result === "correct" ? <Check size={15} /> : o.result === "wrong" ? <X size={15} /> : i + 1}</span>
              <div className="rs-q-copy"><strong>{q.prompt}</strong><small>{q.kind === "mcq" ? "Multiple choice" : "Written answer"} · {q.skill}</small></div>
              {o.result === "written" ? <span className="ih-score-chip" data-tone={scoreTone(o.score)}>{o.score}%</span> : <span className="ih-score-chip" data-tone={o.result === "correct" ? "good" : "low"}>{o.result === "correct" ? "Correct" : "Incorrect"}</span>}
              <Link to={hubPath("session")} className="ih-text-link">Review</Link>
            </li>; })}
          </ol>
        </section>
        <div className="ih-side">
          <section className="ih-card" aria-labelledby="rs-skills">
            <header className="ih-card-head"><div><h2 id="rs-skills">Skill changes</h2><p>How this assessment moved your skill scores.</p></div></header>
            <ul className="rs-skills">
              {skillResults.map(s => { const d = s.after - s.before; return <li key={s.name}>
                <strong>{s.name}</strong>
                <div className="rs-skill-bar" aria-hidden="true"><i className="rs-before" style={{ width: Math.min(s.before, s.after) + "%" }} /><i className={d >= 0 ? "rs-gain" : "rs-loss"} style={{ left: Math.min(s.before, s.after) + "%", width: Math.abs(d) + "%" }} /></div>
                <span className="rs-skill-num">{s.before}% → {s.after}%</span>
                <span className="ih-trend" data-dir={d > 0 ? "up" : d < 0 ? "down" : "flat"}>{d > 0 ? "+" : ""}{d}</span>
              </li>; })}
            </ul>
          </section>
          <section className="ih-insight rs-next" aria-labelledby="rs-next">
            <span className="ih-insight-icon"><AiIcon size={16} /></span>
            <div>
              <strong id="rs-next">What to do next</strong>
              <p>Your system design answers are getting stronger, but both missed how you'd verify a fix. Next, try a short session on caching and invalidation, then revisit Next.js rendering, where you dropped a few points.</p>
              <div className="rs-next-actions">
                <Link to={hubPath("setup") + "?skill=System%20design"} className="ih-primary ih-compact">Start caching practice <ArrowRight size={14} /></Link>
                <Link to={hubPath("notes")} className="ih-outline ih-compact">Open notes</Link>
              </div>
            </div>
          </section>
          <section className="ih-card rs-mini">
            <Link to={hubPath("assessments")} className="rs-mini-link"><History size={16} /> See all assessments <ArrowRight size={14} /></Link>
            <Link to={hubPath("session")} className="rs-mini-link"><RotateCcw size={16} /> Retake this assessment <ArrowRight size={14} /></Link>
            <span className="rs-mini-link rs-mini-muted"><SkipForward size={16} /> Skipped questions are never counted against you</span>
          </section>
        </div>
      </div>
    </div>
  </ApplicationLayout>;
}
