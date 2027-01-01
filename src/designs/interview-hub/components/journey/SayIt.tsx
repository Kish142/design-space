import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, Mic, RotateCcw } from "lucide-react";
import { clock } from "../../boss-data";
import "./skill-practice.css";

export const Next = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" className="st-primary" onClick={onClick}>{children} <ArrowRight size={15} aria-hidden="true" /></button>;

const LIMIT = 60;
const checks = ["I gave my answer first, then explained", "I used one real example", "I said what I did, not only my team"];

/** Say one answer out loud. Nothing is recorded, and people check their own answer. */
export function SayIt({ questions, onDone }: { questions: string[]; onDone?: () => void }) {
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
  function start() { setLeft(LIMIT); onDone?.(); }

  return (
    <>
      <h3>“{questions[index]}”</h3>
      {over ? <>
        <p className="skp-result">{left === 0 ? "The 60 seconds are over. Try a shorter answer next time." : `You finished in ${LIMIT - (left ?? 0)} seconds.`}</p>
        <fieldset className="skp-checks"><legend>Check your own answer</legend>{checks.map(item => <label key={item}><input type="checkbox" checked={ticked.includes(item)} onChange={() => setTicked(current => current.includes(item) ? current.filter(entry => entry !== item) : [...current, item])} />{item}</label>)}</fieldset>
        <div className="skp-foot"><button type="button" className="st-secondary" onClick={() => reset(index)}><RotateCcw size={15} aria-hidden="true" /> Say it again</button>{questions.length > 1 && <Next onClick={() => reset((index + 1) % questions.length)}>Next question</Next>}</div>
      </> : <>
        <div className="skp-timer"><strong role="timer">{clock(left ?? LIMIT)}</strong><span aria-hidden="true"><i style={{ width: `${((left ?? LIMIT) / LIMIT) * 100}%` }} /></span></div>
        <div className="skp-foot"><p>Say your answer out loud. Nothing is recorded.</p>{running ? <button type="button" className="st-primary" onClick={() => setStopped(true)}>I'm done</button> : <button type="button" className="st-primary" onClick={start}><Mic size={16} aria-hidden="true" /> Start 60 seconds</button>}</div>
      </>}
    </>
  );
}
