import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { clock } from "../../boss-data";
import { agreement, assessmentGroups } from "../../skill-tests";
import { TestPicture } from "./TestPicture";
import type { Assessment, Questionnaire, SkillTest } from "../../explore.types";

/** The coloured panel beside every test. */
const Side = ({ test, children }: { test: Assessment; children?: ReactNode }) => <aside><TestPicture id={test.id} /><h2 id="exp-title">{test.label}</h2>{children}</aside>;

/** One test at a time. The reason appears after each answer, and nothing repeats until you start again. */
function Runner({ test, next, onNext }: { test: SkillTest; next?: Assessment; onNext: (id: string) => void }) {
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState<number>();
  const total = test.questions.length;
  const over = index >= total || left === 0;
  const running = left !== undefined && !over;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft(value => value === undefined ? value : Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  function restart() { setAnswers([]); setIndex(0); setLeft(undefined); }

  const steps = <ol className="exp-steps" aria-hidden="true">{test.questions.map((item, place) => <li key={place} data-state={answers[place] === undefined ? place === index ? "now" : undefined : answers[place] === item.answer ? "right" : "wrong"} />)}</ol>;

  if (over) {
    const correct = test.questions.filter((item, place) => answers[place] === item.answer).length;
    const review = test.questions.map((item, place) => ({ item, place })).filter(({ item, place }) => answers[place] !== item.answer);
    return (
      <div className="exp-paper"><Side test={test}>{steps}</Side><div className="exp-run">
        <h3>{left === 0 ? "Time is up. " : ""}{correct} of {total} correct</h3>
        {review.length ? <><p>Look at {review.length === 1 ? "this one" : "these"} again:</p><ul className="exp-review">{review.map(({ item, place }) => <li key={place}><strong>{item.ask}</strong><span>{item.options[item.answer]}</span>{item.why}</li>)}</ul></> : <p>Every answer was right.</p>}
        <div className="exp-after">{next && <button type="button" className="st-primary" onClick={() => onNext(next.id)}>Next test: {next.label} <ArrowRight size={15} aria-hidden="true" /></button>}<button type="button" className="st-secondary" onClick={restart}><RotateCcw size={15} aria-hidden="true" /> Start again</button></div>
      </div></div>
    );
  }

  const question = test.questions[index];
  const choice = answers[index];
  const answered = choice !== undefined;
  return (
    <div className="exp-paper"><Side test={test}>
      <p>Question {index + 1} of {total}</p>
      {steps}
      {left === undefined ? <button type="button" className="exp-time" onClick={() => setLeft(test.minutes * 60)}>Time me: {test.minutes} min</button> : <strong role="timer">{clock(left)}</strong>}
    </Side><div className="exp-run">
      <h3>{question.ask}</h3>
      {question.quote && <blockquote>{question.quote}</blockquote>}
      {question.table && <table><thead><tr>{question.table[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead><tbody>{question.table.slice(1).map(row => <tr key={row[0]}>{row.map((cell, place) => place ? <td key={place}>{cell}</td> : <th key={place} scope="row">{cell}</th>)}</tr>)}</tbody></table>}
      <ul className="exp-options">{question.options.map((option, place) => {
        const state = !answered ? undefined : place === question.answer ? "right" : place === choice ? "wrong" : "other";
        return <li key={option}><button type="button" data-state={state} disabled={answered} onClick={() => setAnswers(current => { const next = [...current]; next[index] = place; return next; })}><i aria-hidden="true">{state === "right" ? <Check size={14} strokeWidth={3} /> : state === "wrong" ? <X size={14} strokeWidth={3} /> : "ABCD"[place]}</i>{option}</button></li>;
      })}</ul>
      <div className="exp-why" aria-live="polite">{answered && <><p><strong>{choice === question.answer ? "Correct. " : "Not quite. "}</strong>{question.why}</p><button type="button" className="st-secondary" onClick={() => setIndex(index + 1)}>{index + 1 === total ? "See my result" : "Next question"} <ArrowRight size={15} aria-hidden="true" /></button></>}</div>
    </div></div>
  );
}

/** Personality questionnaires are only explained. We never score or judge personality. */
function Statements({ test }: { test: Questionnaire }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  return (
    <div className="exp-paper"><Side test={test}><p>There are no right answers, so answer as yourself. ResKit never scores your personality.</p></Side><div className="exp-run">
      <h3>How much do you agree?</h3>
      <ul className="exp-statements">{test.statements.map(line => <li key={line}><span>{line}</span><div role="group" aria-label={line}>{agreement.map(word => <button key={word} type="button" aria-pressed={picked[line] === word} onClick={() => setPicked(current => ({ ...current, [line]: word }))}>{word}</button>)}</div></li>)}</ul>
    </div></div>
  );
}

const sizeOf = (test: Assessment) => "questions" in test ? test.questions.length : test.statements.length;

/** Twelve picture cards in four groups. Every card opens a test. */
export function Assessments() {
  const [openId, setOpenId] = useState<string>();
  const group = assessmentGroups.find(item => item.tests.some(test => test.id === openId));
  const test = group?.tests.find(item => item.id === openId);
  const next = group && test && group.tests[group.tests.indexOf(test) + 1];

  if (group && test) return (
    <section data-tone={group.tone} aria-labelledby="exp-title" data-design-id="exp-test" data-design-name="Skill test">
      <button type="button" className="exp-back" onClick={() => setOpenId(undefined)}><ArrowLeft size={16} aria-hidden="true" /> All skill tests</button>
      {"questions" in test ? <Runner key={test.id} test={test} next={next} onNext={setOpenId} /> : <Statements key={test.id} test={test} />}
    </section>
  );

  return (
    <section aria-labelledby="exp-title" data-design-id="exp-assessments" data-design-name="Skill tests">
      <header className="exp-head"><h2 id="exp-title">Warm up for the tests employers send</h2></header>
      <div className="exp-tests">{assessmentGroups.map(item => <section key={item.id} data-tone={item.tone} aria-labelledby={`exp-${item.id}`}>
        <h3 id={`exp-${item.id}`}>{item.label}</h3>
        <p>{item.note}</p>
        <ul>{item.tests.map(entry => <li key={entry.id}><button type="button" onClick={() => setOpenId(entry.id)}><TestPicture id={entry.id} /><span><strong>{entry.label}</strong>{sizeOf(entry)} {"questions" in entry ? "questions" : "statements"}, {entry.minutes} min</span></button></li>)}</ul>
      </section>)}</div>
    </section>
  );
}
