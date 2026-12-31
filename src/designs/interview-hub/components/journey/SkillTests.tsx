import { useEffect, useState } from "react";
import { ArrowRight, Calculator, Check, ClipboardList, Laptop, RotateCcw, Users, X } from "lucide-react";
import { clock } from "../../boss-data";
import { agreement, questionnaire, skillTests } from "../../skill-tests";
import type { SkillTest } from "../../explore.types";

const icons = { reasoning: Calculator, digital: Laptop, work: Users };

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
      <div className="exp-run" data-tone={test.tone}>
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
    <div className="exp-run" data-tone={test.tone}>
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
function Questionnaire() {
  const [picked, setPicked] = useState<Record<string, string>>({});
  return (
    <div className="exp-run" data-tone="warning">
      <h3>Some employers send statements like these</h3>
      <ul className="exp-statements">{questionnaire.map(line => <li key={line}><span>{line}</span><div role="group" aria-label={line}>{agreement.map(word => <button key={word} type="button" aria-pressed={picked[line] === word} onClick={() => setPicked(current => ({ ...current, [line]: word }))}>{word}</button>)}</div></li>)}</ul>
      <p>There are no right answers, so answer as yourself. ResKit never scores your personality.</p>
    </div>
  );
}

export function SkillTests() {
  const [openId, setOpenId] = useState(skillTests[0].id);
  const test = skillTests.find(item => item.id === openId);
  return (
    <section className="exp-tests" aria-labelledby="exp-tests-title" data-design-id="exp-tests" data-design-name="Skill tests">
      <header><h2 id="exp-tests-title">Practise the tests employers send</h2><p>Many jobs ask for one before the interview.</p></header>
      <div className="exp-bench">
        <div className="exp-kinds" role="group" aria-label="Skill tests">
          {skillTests.map(item => { const Icon = icons[item.id as keyof typeof icons]; return <button key={item.id} type="button" data-tone={item.tone} aria-pressed={openId === item.id} onClick={() => setOpenId(item.id)}><i><Icon size={19} aria-hidden="true" /></i><span><strong>{item.label}</strong>{item.note}</span><em>{item.questions.length} questions</em></button>; })}
          <button type="button" data-tone="warning" aria-pressed={!test} onClick={() => setOpenId("questionnaire")}><i><ClipboardList size={19} aria-hidden="true" /></i><span><strong>Personality questionnaire</strong>See what to expect</span><em>Not scored</em></button>
        </div>
        {test ? <Runner key={test.id} test={test} /> : <Questionnaire />}
      </div>
    </section>
  );
}
