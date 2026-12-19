import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, BookmarkPlus, Check, CheckCircle2, ChevronDown, Clock3, Lightbulb, LogOut, MessageSquareText, SkipForward, X, XCircle } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { scoreTone } from "../prep-data";
import { difficultyLabels, hubPath, sampleAssessment } from "../practice-data";
import type { McqQuestion, WrittenQuestion } from "../practice-data";
import { useNotes } from "../notes-store";
import { ReadinessRing } from "../components/HubParts";
import "./interview-hub.css";
import "./practice.css";

type Answer = { choice?: number; text?: string; checked?: boolean; skipped?: boolean; evaluated?: boolean };
const letters = ["A", "B", "C", "D"];

function useElapsed() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => { const t = window.setInterval(() => setSeconds(s => s + 1), 1000); return () => window.clearInterval(t); }, []);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function McqView({ q, answer, onChange }: { q: McqQuestion; answer: Answer; onChange: (a: Answer) => void }) {
  const checked = answer.checked;
  return <>
    <div className="as-options" role="radiogroup" aria-label="Answer options">
      {q.options.map((option, i) => {
        const state = checked ? (i === q.answer ? "correct" : i === answer.choice ? "wrong" : "idle") : answer.choice === i ? "selected" : "idle";
        return <button key={option} type="button" role="radio" aria-checked={answer.choice === i} disabled={checked} className="as-option" data-state={state} onClick={() => onChange({ ...answer, choice: i })}>
          <span className="as-letter">{state === "correct" ? <Check size={15} /> : state === "wrong" ? <X size={15} /> : letters[i]}</span>
          <span>{option}</span>
        </button>;
      })}
    </div>
    {checked && <div className="as-explain" data-correct={answer.choice === q.answer} role="status">
      {answer.choice === q.answer ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
      <div><strong>{answer.choice === q.answer ? "Correct" : `Not quite. The answer is ${letters[q.answer]}.`}</strong><p>{q.explanation}</p></div>
    </div>}
  </>;
}

function WrittenFeedbackPanel({ q }: { q: WrittenQuestion }) {
  const save = useNotes(s => s.save);
  const [saved, setSaved] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const f = q.feedback;
  function saveNote() {
    save({ id: "fb-" + q.id, title: q.prompt.length > 70 ? q.prompt.slice(0, 67) + "…" : q.prompt, body: f.modelAnswer.join(" "), source: "feedback", job: "Northstar Labs", skill: q.skill, date: "Today" });
    setSaved(true);
  }
  return <section className="as-feedback" aria-label="AI feedback" data-design-id="ih-ai-feedback">
    <header className="as-feedback-head">
      <ReadinessRing value={f.score} size={92} label="Score" tone="light" />
      <div>
        <span className="ih-coach-badge"><AiIcon size={13} /> AI feedback</span>
        <h3>{f.score >= 75 ? "Strong answer" : f.score >= 60 ? "Good start, a few gaps" : "Needs more depth"}</h3>
        <p>Here's how your answer compares with what interviewers look for.</p>
      </div>
    </header>
    <ul className="as-criteria">
      {f.criteria.map(c => <li key={c.name} data-tone={scoreTone(c.score * 10)}>
        <div className="as-criteria-top"><strong>{c.name}</strong><span>{c.score}/10</span></div>
        <div className="ih-bar" aria-hidden="true"><i style={{ width: c.score * 10 + "%" }} /></div>
        <small>{c.note}</small>
      </li>)}
    </ul>
    <div className="as-lists">
      <div className="as-list" data-tone="good"><h4><CheckCircle2 size={16} /> What worked</h4><ul>{f.strengths.map(s => <li key={s}>{s}</li>)}</ul></div>
      <div className="as-list" data-tone="improve"><h4><Lightbulb size={16} /> How to improve</h4><ul>{f.improvements.map(s => <li key={s}>{s}</li>)}</ul></div>
    </div>
    <div className="as-model">
      <button type="button" className="as-model-toggle" aria-expanded={showModel} onClick={() => setShowModel(v => !v)}>A stronger answer outline <ChevronDown size={16} /></button>
      {showModel && <ol>{f.modelAnswer.map(s => <li key={s}>{s}</li>)}</ol>}
    </div>
    <div className="as-feedback-actions">
      <button type="button" className="ih-outline" onClick={saveNote} disabled={saved}>{saved ? <><Check size={15} /> Saved to notes</> : <><BookmarkPlus size={15} /> Save to notes</>}</button>
      <button type="button" className="ih-outline"><MessageSquareText size={15} /> Ask ResKit about this</button>
    </div>
  </section>;
}

export function AssessmentSessionPage() {
  const navigate = useNavigate();
  const qs = sampleAssessment.questions;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>(() => qs.map(q => (q.kind === "written" ? { text: q.draft } : {})));
  const [evaluating, setEvaluating] = useState(false);
  const [hint, setHint] = useState(false);
  const [exit, setExit] = useState(false);
  const elapsed = useElapsed();
  const q = qs[index], a = answers[index];
  const done = answers.filter(x => x.checked || x.evaluated || x.skipped).length;
  const isLast = index === qs.length - 1;
  const answered = q.kind === "mcq" ? a.checked : a.evaluated;

  function update(next: Answer) { setAnswers(old => old.map((x, i) => (i === index ? next : x))); }
  function go(i: number) { setIndex(i); setHint(false); }
  function next() { if (isLast) navigate(hubPath("results")); else go(index + 1); }
  function submit() {
    if (q.kind === "mcq") { update({ ...a, checked: true }); return; }
    setEvaluating(true);
    window.setTimeout(() => { setEvaluating(false); update({ ...a, evaluated: true }); }, 1500);
  }
  const words = (a.text ?? "").trim().split(/\s+/).filter(Boolean).length;
  const canSubmit = q.kind === "mcq" ? a.choice !== undefined : words >= 15;

  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page as-page" data-design-id="ih-session" data-design-name="Assessment session">
      <header className="as-top">
        <div className="as-top-title">
          <span className="ih-coach-badge"><AiIcon size={13} /> Mixed · {difficultyLabels[sampleAssessment.difficulty]}</span>
          <h1>{sampleAssessment.title}</h1>
          <p>{sampleAssessment.job}</p>
        </div>
        <div className="as-top-meta">
          <span className="as-timer" title="Not timed. This only shows elapsed time."><Clock3 size={15} /> {elapsed}</span>
          <button type="button" className="ih-outline" onClick={() => setExit(true)}><LogOut size={15} /> Exit</button>
        </div>
      </header>

      <div className="as-progress" aria-label={`${done} of ${qs.length} questions done`}>
        <div className="as-progress-bar"><i style={{ width: (done / qs.length) * 100 + "%" }} /></div>
        <span>{done} of {qs.length} done</span>
      </div>

      <div className="as-layout">
        <nav className="as-rail" aria-label="Questions">
          {qs.map((item, i) => { const x = answers[i]; const state = x.skipped ? "skipped" : x.checked ? (item.kind === "mcq" && x.choice === item.answer ? "correct" : "wrong") : x.evaluated ? "evaluated" : "open"; return <button key={item.id} type="button" className="as-rail-item" aria-current={i === index ? "step" : undefined} data-state={state} onClick={() => go(i)}>
            <span className="as-rail-num">{state === "correct" || state === "evaluated" ? <Check size={14} /> : state === "wrong" ? <X size={14} /> : i + 1}</span>
            <span className="as-rail-copy"><strong>{item.kind === "mcq" ? "Multiple choice" : "Written answer"}</strong><small>{item.skill}</small></span>
          </button>; })}
        </nav>

        <section className="as-card" aria-labelledby="as-q">
          <div className="as-q-meta">
            <span>Question {index + 1} of {qs.length}</span>
            <span className="as-tag">{q.skill}</span>
            <span className="as-tag" data-level={q.difficulty}>{difficultyLabels[q.difficulty]}</span>
          </div>
          <h2 id="as-q">{q.prompt}</h2>
          {q.kind === "written" && q.context && <p className="as-context">{q.context}</p>}

          {q.kind === "mcq" ? <McqView q={q} answer={a} onChange={update} /> : <>
            {!a.evaluated && <>
              <label className="as-answer">
                <span className="ih-sr">Your answer</span>
                <textarea id={"answer-" + q.id} value={a.text ?? ""} disabled={evaluating} placeholder="Explain your approach step by step, as you would in the interview." onChange={e => update({ ...a, text: e.target.value })} rows={8} />
              </label>
              <div className="as-answer-foot">
                <span className={words < 15 ? "as-words as-words-low" : "as-words"}>{words} words{words < 15 ? " · write at least 15 for useful feedback" : ""}</span>
                <button type="button" className="ih-text-link" aria-expanded={hint} onClick={() => setHint(v => !v)}><Lightbulb size={14} /> {hint ? "Hide hint" : "Show a hint"}</button>
              </div>
              {hint && <p className="as-hint"><Lightbulb size={16} /> {q.hint}</p>}
            </>}
            {a.evaluated && <>
              <details className="as-your-answer"><summary>Your answer</summary><p>{a.text}</p></details>
              <WrittenFeedbackPanel q={q} />
            </>}
          </>}

          {evaluating && <div className="as-evaluating" role="status"><span className="ps-spinner" aria-hidden="true" /> Reviewing your answer for accuracy, depth and clarity…</div>}

          <footer className="as-actions">
            <button type="button" className="ih-outline" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={15} /> Previous</button>
            <div className="as-actions-right">
              {!answered && <button type="button" className="ih-text-link as-skip" onClick={() => { update({ ...a, skipped: true }); next(); }}><SkipForward size={14} /> Skip</button>}
              {answered
                ? <button type="button" className="ih-primary" onClick={next}>{isLast ? "See results" : "Next question"} <ArrowRight size={15} /></button>
                : <button type="button" className="ih-primary" disabled={!canSubmit || evaluating} onClick={submit}>{q.kind === "mcq" ? "Check answer" : "Submit for feedback"}</button>}
            </div>
          </footer>
        </section>
      </div>

      {exit && <ConfirmDialog title="Leave this assessment?" confirmLabel="Leave assessment" onCancel={() => setExit(false)} onConfirm={() => navigate(hubPath("overview"))}>
        <p>Answers you've checked so far are kept in your history. Unanswered questions won't count towards your scores.</p>
      </ConfirmDialog>}
    </div>
  </ApplicationLayout>;
}
