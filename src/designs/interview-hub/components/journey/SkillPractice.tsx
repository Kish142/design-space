import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, BookOpen, BriefcaseBusiness, Check, CircleHelp, Code, FileText, Flag, MessagesSquare, Mic, NotebookPen, Puzzle, RotateCcw, Scale, Target, UsersRound, X } from "lucide-react";
import { clock } from "../../boss-data";
import type { JourneyJob, JourneyView, Round, Scenario, Story } from "../../journey.types";
import { areasFor, claimsFor, nextRound, whenText } from "../../journey-data";
import { areaLabels, claimLabels, levelNames } from "../../prep-data";
import type { AreaId } from "../../prep.types";
import { aiStatements } from "../../practice-data";
import type { StudioJob } from "../../studio.types";
import "./explore.css";
import "./skill-practice.css";

type ExerciseId = "question" | "situation" | "say" | "ai" | "coding" | "resume" | "story";
const exercises: Record<ExerciseId, { label: string; minutes: number; icon: typeof Check }> = {
  question: { label: "Quick questions", minutes: 5, icon: CircleHelp },
  situation: { label: "Real situation", minutes: 10, icon: UsersRound },
  say: { label: "60-second answer", minutes: 1, icon: Mic },
  ai: { label: "Be the boss of AI", minutes: 5, icon: Flag },
  coding: { label: "Coding", minutes: 20, icon: Code },
  resume: { label: "Resume Defence", minutes: 10, icon: FileText },
  story: { label: "Write a story", minutes: 5, icon: NotebookPen },
};
const order: ExerciseId[] = ["question", "situation", "say", "ai", "coding", "resume", "story"];
/** The exercises that train each skill, best one first. */
const skills: Record<AreaId, { icon: typeof Check; best: ExerciseId[] }> = {
  knowledge: { icon: BookOpen, best: ["question", "ai"] },
  problem: { icon: Puzzle, best: ["situation", "coding"] },
  communication: { icon: MessagesSquare, best: ["say", "situation"] },
  experience: { icon: BriefcaseBusiness, best: ["say", "resume", "story"] },
  judgment: { icon: Scale, best: ["situation", "ai"] },
  role: { icon: Target, best: ["say", "question"] },
};
const inSentence = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

type OptionState = "right" | "wrong" | "other" | undefined;
const stateOf = (index: number, answer: number, choice?: number): OptionState => choice === undefined ? undefined : index === answer ? "right" : index === choice ? "wrong" : "other";

function Options({ options, answer, choice, onChoose, flag = false }: { /** True when people look for the wrong line, so the answer gets a flag and not a tick. */ flag?: boolean; options: string[]; answer: number; choice?: number; onChoose: (index: number) => void }) {
  return <ul className="exp-options">{options.map((option, index) => {
    const state = stateOf(index, answer, choice);
    return <li key={option}><button type="button" data-state={state} disabled={choice !== undefined} onClick={() => onChoose(index)}><i aria-hidden="true">{state === "right" ? flag ? <Flag size={14} strokeWidth={2.5} /> : <Check size={14} strokeWidth={3} /> : state === "wrong" ? <X size={14} strokeWidth={3} /> : "ABCD"[index]}</i><span>{option}</span></button></li>;
  })}</ul>;
}

const Next = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" className="st-primary" onClick={onClick}>{children} <ArrowRight size={15} aria-hidden="true" /></button>;

function Questions({ job, answers, onAnswer }: { job: StudioJob; answers: Record<string, number>; onAnswer: (id: string, choice: number) => void }) {
  const fresh = () => job.mcq.find(item => answers[item.id] === undefined)?.id;
  const [id, setId] = useState(fresh);
  const question = job.mcq.find(item => item.id === id);
  if (!question) return <><h3>You have answered every question</h3><p>We don't repeat questions. Try another exercise from the list.</p></>;
  const choice = answers[question.id];
  return (
    <>
      <h3>{question.ask}</h3>
      <Options options={question.options} answer={question.answer} choice={choice} onChoose={index => onAnswer(question.id, index)} />
      <div className="exp-why" aria-live="polite">{choice !== undefined && <><p><strong>{choice === question.answer ? "Correct. " : "Not quite. "}</strong>{question.why} <small>Source: {question.source}</small></p><Next onClick={() => setId(fresh())}>Next question</Next></>}</div>
    </>
  );
}

function Situation({ scenario, onDone }: { scenario: Scenario; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const step = scenario.steps[index];
  if (!step) return <><h3>You reached the end</h3><p>Now say your reasons out loud, the way you would in an interview.</p><button type="button" className="st-secondary" onClick={() => setIndex(0)}><RotateCcw size={15} aria-hidden="true" /> Start again</button></>;
  // The data lists the strongest choice first, so turn the list to move it around.
  const turn = (index + 1) % step.choices.length;
  const choices = [...step.choices.slice(turn), ...step.choices.slice(0, turn)];
  const totals = choices.map(item => item.scores.reduce((sum, score) => sum + score, 0));
  const best = totals.indexOf(Math.max(...totals));
  return (
    <>
      <p className="skp-scene">{scenario.setting}</p>
      <h3><span>{step.who}</span>“{step.says}”</h3>
      <Options options={choices.map(item => item.text)} answer={best} choice={choice} onChoose={next => { setChoice(next); onDone(); }} />
      <div className="exp-why" aria-live="polite">{choice !== undefined && <><p><strong>{choice === best ? "Strong choice. " : "There is a stronger choice. "}</strong>{choices[choice].result}</p><Next onClick={() => { setIndex(index + 1); setChoice(undefined); }}>{index + 1 === scenario.steps.length ? "Finish" : "What happens next"}</Next></>}</div>
    </>
  );
}

const LIMIT = 60;
const checks = ["I gave my answer first, then explained", "I used one real example", "I said what I did, not only my team"];

/** Say one answer out loud. Nothing is recorded, and people check their own answer. */
function SayIt({ questions, onDone }: { questions: string[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState<number>();
  const [stopped, setStopped] = useState(false);
  const [ticked, setTicked] = useState<string[]>([]);
  const running = left !== undefined && left > 0 && !stopped;
  const over = stopped || left === 0;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft(value => value === undefined ? value : Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  function reset(next: number) { setIndex(next); setLeft(undefined); setStopped(false); setTicked([]); }
  function start() { setLeft(LIMIT); onDone(); }

  return (
    <>
      <h3>“{questions[index]}”</h3>
      {over ? <>
        <p className="skp-result">{left === 0 ? "The 60 seconds are over. Try a shorter answer next time." : `You finished in ${LIMIT - (left ?? 0)} seconds.`}</p>
        <fieldset className="skp-checks"><legend>Check your own answer</legend>{checks.map(item => <label key={item}><input type="checkbox" checked={ticked.includes(item)} onChange={() => setTicked(current => current.includes(item) ? current.filter(entry => entry !== item) : [...current, item])} />{item}</label>)}</fieldset>
        <div className="skp-foot"><button type="button" className="st-secondary" onClick={() => reset(index)}><RotateCcw size={15} aria-hidden="true" /> Say it again</button><Next onClick={() => reset((index + 1) % questions.length)}>Next question</Next></div>
      </> : <>
        <div className="skp-timer"><strong role="timer">{clock(left ?? LIMIT)}</strong><span aria-hidden="true"><i style={{ width: `${((left ?? LIMIT) / LIMIT) * 100}%` }} /></span></div>
        <div className="skp-foot"><p>Say your answer out loud. Nothing is recorded.</p>{running ? <button type="button" className="st-primary" onClick={() => setStopped(true)}>I'm done</button> : <button type="button" className="st-primary" onClick={start}><Mic size={16} aria-hidden="true" /> Start 60 seconds</button>}</div>
      </>}
    </>
  );
}

function CatchAi({ set, onDone, onMore }: { set: { lines: string[]; wrong: number; why: string }; onDone: () => void; onMore: () => void }) {
  const [choice, setChoice] = useState<number>();
  return (
    <>
      <h3>AI wrote these. Which one is wrong?</h3>
      <div className="skp-lines"><Options flag options={set.lines} answer={set.wrong} choice={choice} onChoose={index => { setChoice(index); onDone(); }} /></div>
      <div className="exp-why" aria-live="polite">{choice !== undefined && <><p><strong>{choice === set.wrong ? "You caught it. " : "Not that one. "}</strong>{set.why}</p><Next onClick={onMore}>Full challenge</Next></>}</div>
    </>
  );
}

/** Practise one skill at a time. Pick a skill, and do a short exercise on the same page. */
export function SkillPractice({ job, data, rounds, stories, answers, onAnswer, onView }: { job: StudioJob; data: JourneyJob; rounds: Round[]; stories: Story[]; answers: Record<string, number>; onAnswer: (id: string, choice: number) => void; onView: (view: JourneyView) => void }) {
  const navigate = useNavigate();
  const areas = areasFor(job.id);
  const upcoming = nextRound(rounds);
  const weakest = areas.filter(area => upcoming?.tests.includes(area.id)).sort((a, b) => a.level - b.level)[0];
  const [skill, setSkill] = useState<AreaId>(weakest?.id ?? "knowledge");
  const ids = order.filter(id => id !== "coding" || job.coding.length);
  const best = skills[skill].best.filter(id => ids.includes(id));
  const [open, setOpen] = useState<ExerciseId>(best[0]);
  const [tried, setTried] = useState<ExerciseId[]>([]);
  const done = (id: ExerciseId) => setTried(current => current.includes(id) ? current : [...current, id]);
  const claims = claimsFor(job.id);
  const claim = claims.find(item => item.status !== "defended") ?? claims[0];
  const task = job.coding[0];
  const gap = data.storyQuestions.find(question => !stories.some(story => story.answers.includes(question)));
  const spoken: Partial<Record<AreaId, string[]>> = { experience: data.storyQuestions, role: data.extraPeople.map(person => person.asks) };
  const scenario = data.scenarios[skill === "judgment" || skill === "communication" ? data.scenarios.length - 1 : 0];
  const Icon = exercises[open].icon;
  const row = (id: ExerciseId) => { const item = exercises[id]; const RowIcon = item.icon; return <li key={id}><button type="button" aria-pressed={open === id} onClick={() => setOpen(id)}><i aria-hidden="true">{tried.includes(id) ? <Check size={17} strokeWidth={3} /> : <RowIcon size={18} />}</i><strong>{item.label}</strong><span>{tried.includes(id) ? "Tried" : `${item.minutes} min`}</span></button></li>; };

  return (
    <div className="exp skp">
      <section aria-labelledby="skp-title" data-design-id="skp-skills" data-design-name="Skills">
        <header><h2 id="skp-title">What do you want to get better at?</h2>{weakest && upcoming && <p>Start with {inSentence(areaLabels[weakest.id])}. Your {inSentence(upcoming.name)} checks it {inSentence(whenText(upcoming))}.</p>}</header>
        <ul className="skp-skills">{areas.map(area => { const SkillIcon = skills[area.id].icon; const on = area.id === skill; return <li key={area.id}><button type="button" aria-pressed={on} onClick={() => { setSkill(area.id); setOpen(skills[area.id].best.filter(id => ids.includes(id))[0]); }}><i aria-hidden="true">{on ? <Check size={19} strokeWidth={3} /> : <SkillIcon size={20} />}</i><span><strong>{areaLabels[area.id]}</strong>{levelNames[area.level]}</span><b aria-hidden="true">{[1, 2, 3].map(step => <em key={step} data-on={area.level >= step} />)}</b></button></li>; })}</ul>
      </section>

      <div className="skp-work">
        <section className="skp-card" aria-labelledby="skp-open" data-design-id="skp-exercise" data-design-name="Exercise">
          <header><i aria-hidden="true"><Icon size={20} /></i><h2 id="skp-open">{exercises[open].label}</h2></header>
          <div className="skp-body" key={`${job.id}-${skill}-${open}`}>
            {open === "question" && <Questions job={job} answers={answers} onAnswer={(id, choice) => { onAnswer(id, choice); done("question"); }} />}
            {open === "situation" && <Situation scenario={scenario} onDone={() => done("situation")} />}
            {open === "say" && <SayIt questions={spoken[skill] ?? job.moments.map(moment => moment.question)} onDone={() => done("say")} />}
            {open === "ai" && <CatchAi set={aiStatements[job.id]} onDone={() => done("ai")} onMore={() => navigate(`/designs/interview-hub/boss-of-ai?variant=${job.id === "developer" ? "developer" : "support"}`)} />}
            {open === "coding" && task && <><h3>{task.title}</h3><p>{task.brief}</p><pre>{task.starter}</pre><div className="skp-foot"><p>{task.tests.length} tests check your code.</p><Next onClick={() => onView("coding")}>Open the editor</Next></div></>}
            {open === "resume" && <><p>Your resume says</p><h3>“{claim.text}”</h3><p className="skp-ask"><span>They will ask</span>{claim.questions[0].ask}</p><div className="skp-foot"><p>{claimLabels[claim.status]}</p><Next onClick={() => navigate(`/designs/interview-hub/resume-defence?variant=${job.id}`)}>Defend this line</Next></div></>}
            {open === "story" && <><p>{gap ? "You have no story yet for" : "Every common question has a story. Add another for"}</p><h3>“{gap ?? data.storyQuestions[0]}”</h3><ol className="skp-parts">{["What was happening", "What you had to do", "What you did", "What changed"].map(part => <li key={part}>{part}</li>)}</ol><div className="skp-foot"><p>Write one short line for each part.</p><Next onClick={() => onView("stories")}>Write the story</Next></div></>}
          </div>
        </section>
        <nav className="skp-list" aria-label="Exercises" data-design-id="skp-list" data-design-name="Exercises">
          <h3>Best for this skill</h3>
          <ul>{best.map(row)}</ul>
          <h3>More exercises</h3>
          <ul>{ids.filter(id => !best.includes(id)).map(row)}</ul>
        </nav>
      </div>
    </div>
  );
}
