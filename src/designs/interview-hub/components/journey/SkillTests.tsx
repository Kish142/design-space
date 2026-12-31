import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { clock } from "../../boss-data";
import { agreement, assessmentGroups } from "../../skill-tests";
import type { Assessment, Questionnaire, SkillTest } from "../../explore.types";

/** One test at a time. The reason appears after each answer, and nothing repeats until you start again. */
function Runner({ test }: { test: SkillTest }) {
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

  if (over) {
    const correct = test.questions.filter((item, place) => answers[place] === item.answer).length;
    const review = test.questions.map((item, place) => ({ item, place })).filter(({ item, place }) => answers[place] !== item.answer);
    return (
      <div className="exp-run">
        <h3>{left === 0 ? "Time is up. " : ""}{correct} of {total} correct</h3>
        {review.length ? <><p>Look at {review.length === 1 ? "this one" : "these"} again:</p><ul className="exp-review">{review.map(({ item, place }) => <li key={place}><strong>{item.ask}</strong><span>{item.options[item.answer]}</span>{item.why}</li>)}</ul></> : <p>Every answer was right.</p>}
        <button type="button" className="st-secondary" onClick={restart}><RotateCcw size={15} aria-hidden="true" /> Start again</button>
      </div>
    );
  }

  const question = test.questions[index];
  const choice = answers[index];
  const answered = choice !== undefined;
  return (
    <div className="exp-run">
      <header>
        <p>Question {index + 1} of {total}</p>
        <ol className="exp-steps" aria-hidden="true">{test.questions.map((item, place) => <li key={place} data-state={answers[place] === undefined ? place === index ? "now" : undefined : answers[place] === item.answer ? "right" : "wrong"} />)}</ol>
        {left === undefined ? <button type="button" className="ih-text-link" onClick={() => setLeft(test.minutes * 60)}>Time me: {test.minutes} min</button> : <strong role="timer">{clock(left)}</strong>}
      </header>
      <h3>{question.ask}</h3>
      {question.quote && <blockquote>{question.quote}</blockquote>}
      {question.table && <table><thead><tr>{question.table[0].map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead><tbody>{question.table.slice(1).map(row => <tr key={row[0]}>{row.map((cell, place) => place ? <td key={place}>{cell}</td> : <th key={place} scope="row">{cell}</th>)}</tr>)}</tbody></table>}
      <ul className="exp-options">{question.options.map((option, place) => {
        const state = !answered ? undefined : place === question.answer ? "right" : place === choice ? "wrong" : "other";
        return <li key={option}><button type="button" data-state={state} disabled={answered} onClick={() => setAnswers(current => { const next = [...current]; next[index] = place; return next; })}><i aria-hidden="true">{state === "right" ? <Check size={14} strokeWidth={3} /> : state === "wrong" ? <X size={14} strokeWidth={3} /> : "ABCD"[place]}</i>{option}</button></li>;
      })}</ul>
      <div className="exp-why" aria-live="polite">{answered && <><p><strong>{choice === question.answer ? "Correct. " : "Not quite. "}</strong>{question.why}</p><button type="button" className="st-secondary" onClick={() => setIndex(index + 1)}>{index + 1 === total ? "See my result" : "Next question"} <ArrowRight size={15} aria-hidden="true" /></button></>}</div>
    </div>
  );
}

/** Personality questionnaires are only explained. We never score or judge personality. */
function Statements({ test }: { test: Questionnaire }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  return (
    <div className="exp-run">
      <h3>How much do you agree?</h3>
      <ul className="exp-statements">{test.statements.map(line => <li key={line}><span>{line}</span><div role="group" aria-label={line}>{agreement.map(word => <button key={word} type="button" aria-pressed={picked[line] === word} onClick={() => setPicked(current => ({ ...current, [line]: word }))}>{word}</button>)}</div></li>)}</ul>
      <p>There are no right answers, so answer as yourself. ResKit never scores your personality.</p>
    </div>
  );
}

const sizeOf = (test: Assessment) => "questions" in test ? test.questions.length : test.statements.length;

/** A small picture of what each kind of test looks like. */
function Sample({ id }: { id: string }) {
  if (id === "aptitude") return <span className="exp-sample" data-kind="row" aria-hidden="true"><b>3</b><b>6</b><b>11</b><b>18</b><b data-ask="true">?</b></span>;
  if (id === "workplace") return <span className="exp-sample" data-kind="chat" aria-hidden="true"><b>Where is my order?</b><b>I'm sorry. Let me check.</b></span>;
  if (id === "psychometric") return <span className="exp-sample" data-kind="scale" aria-hidden="true"><b>I plan my day first.</b><i /><i /><i data-on="true" /><i /><i /></span>;
  return <span className="exp-sample" data-kind="sheet" aria-hidden="true"><b>=SUM(A1:A3)</b><i>120</i><i>80</i><i>45</i></span>;
}

export function TestPage({ id, onBack }: { id: string; onBack: () => void }) {
  const group = assessmentGroups.find(item => item.tests.some(test => test.id === id));
  const test = group?.tests.find(item => item.id === id);
  if (!group || !test) return null;
  return (
    <section data-tone={group.tone} aria-labelledby="exp-title" data-design-id="exp-test" data-design-name="Skill test">
      <button type="button" className="exp-back" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Back to Explore</button>
      <h2 id="exp-title" className="exp-testname">{test.label}</h2>
      {"questions" in test ? <Runner test={test} /> : <Statements test={test} />}
    </section>
  );
}

export function SkillTests({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section aria-labelledby="exp-tests" data-design-id="exp-tests" data-design-name="Skill tests">
      <h2 id="exp-tests" className="exp-title">A test before the interview?</h2>
      <div className="exp-tests">{assessmentGroups.map(group => <section key={group.id} data-tone={group.tone} aria-labelledby={`exp-${group.id}`}>
        <Sample id={group.id} />
        <h3 id={`exp-${group.id}`}>{group.label}</h3>
        <ul>{group.tests.map(test => <li key={test.id}><button type="button" onClick={() => onOpen(test.id)}>{test.label}<span>{sizeOf(test)} {"questions" in test ? "questions" : "statements"}</span></button></li>)}</ul>
        {group.id === "psychometric" && <p>Only to see what to expect. Never scored.</p>}
      </section>)}</div>
    </section>
  );
}
