import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, RotateCcw, X } from "lucide-react";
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

export function Assessments() {
  const [filter, setFilter] = useState<string>();
  const [openId, setOpenId] = useState<string>();
  const test = assessmentGroups.flatMap(group => group.tests).find(item => item.id === openId);

  if (test) return (
    <section className="exp-panel" aria-labelledby="exp-title" data-design-id="exp-test" data-design-name="Assessment">
      <button type="button" className="exp-back" onClick={() => setOpenId(undefined)}><ArrowLeft size={16} aria-hidden="true" /> All assessments</button>
      <h2 id="exp-title" className="exp-testname">{test.label}</h2>
      {"questions" in test ? <Runner key={test.id} test={test} /> : <Statements key={test.id} test={test} />}
    </section>
  );

  return (
    <section className="exp-panel" aria-labelledby="exp-title" data-design-id="exp-assessments" data-design-name="Assessments">
      <header className="exp-head"><h2 id="exp-title"><ClipboardCheck size={30} aria-hidden="true" />Assessments</h2></header>
      <div className="exp-filters" role="group" aria-label="Filter assessments">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter(undefined)}>All</button>
        {assessmentGroups.map(group => <button key={group.id} type="button" aria-pressed={filter === group.id} onClick={() => setFilter(group.id)}>{group.label}</button>)}
      </div>
      {assessmentGroups.filter(group => !filter || group.id === filter).map(group => (
        <section key={group.id} className="exp-group" aria-labelledby={`exp-${group.id}`}>
          <header><div><h3 id={`exp-${group.id}`}>{group.label}</h3><p>{group.note}</p></div><span>{group.tests.length} tests</span></header>
          <ul>{group.tests.map(item => <li key={item.id}>
            <p><b>Free</b><span>{item.topic}</span></p>
            <h4>{item.label}</h4>
            <dl><div><dt>{"questions" in item ? "Questions" : "Statements"}</dt><dd>{sizeOf(item)}</dd></div><div><dt>Duration</dt><dd>{item.minutes} min</dd></div>{"statements" in item && <div><dt>Score</dt><dd>None</dd></div>}</dl>
            <button type="button" aria-label={`Start ${item.label}`} onClick={() => setOpenId(item.id)}>{"questions" in item ? "Start test" : "See example"}</button>
          </li>)}</ul>
        </section>
      ))}
    </section>
  );
}
