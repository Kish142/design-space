import { useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import type { Level, StudioJob } from "../../studio.types";
import { levelLabels } from "../../studio-data";
import { LevelChoice, PageTop } from "./StudioParts";

export function McqPractice({ job, answers, onAnswer, onBack }: { job: StudioJob; answers: Record<string, number>; onAnswer: (id: string, choice: number) => void; onBack: () => void }) {
  const [level, setLevel] = useState<Level>("easy");
  const firstNew = (wanted: Level) => job.mcq.find(item => item.level === wanted && answers[item.id] === undefined)?.id;
  const [currentId, setCurrentId] = useState(() => firstNew("easy"));
  const question = job.mcq.find(item => item.id === currentId);
  const choice = question ? answers[question.id] : undefined;
  const done = job.mcq.filter(item => answers[item.id] !== undefined);
  const correct = done.filter(item => answers[item.id] === item.answer).length;

  function changeLevel(next: Level) {
    setLevel(next);
    setCurrentId(firstNew(next));
  }

  return (
    <div className="st st-narrow">
      <PageTop title="Multiple choice" note={job.role} onBack={onBack}><p className="st-score">{done.length ? <><b>{correct}</b> of {done.length} correct</> : "No answers yet"}</p></PageTop>
      <LevelChoice value={level} onChange={changeLevel} />
      {question ? (
        <section className="st-card st-mcq" aria-labelledby="st-mcq-title" data-design-id="st-mcq" data-design-name="Question">
          <h2 id="st-mcq-title">{question.ask}</h2>
          <ul>{question.options.map((option, index) => {
            const state = choice === undefined ? undefined : index === question.answer ? "right" : index === choice ? "wrong" : "other";
            return <li key={option}><button type="button" data-state={state} disabled={choice !== undefined} onClick={() => onAnswer(question.id, index)}><i>{state === "right" ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : state === "wrong" ? <X size={15} strokeWidth={3} aria-hidden="true" /> : "ABCD"[index]}</i>{option}{state === "right" && <em>Correct answer</em>}{state === "wrong" && <em>Your answer</em>}</button></li>;
          })}</ul>
          {choice !== undefined && <footer role="status"><div><h3>{choice === question.answer ? "Correct" : "Not quite"}</h3><p>{question.why}</p><small>Source: {question.source}</small></div><button type="button" className="st-primary" onClick={() => setCurrentId(firstNew(level))}>Next question <ArrowRight size={16} aria-hidden="true" /></button></footer>}
        </section>
      ) : (
        <section className="st-card st-done"><h2>You have answered every {levelLabels[level].toLowerCase()} question</h2><p>We don't repeat questions. Choose another difficulty to keep going.</p></section>
      )}
    </div>
  );
}
