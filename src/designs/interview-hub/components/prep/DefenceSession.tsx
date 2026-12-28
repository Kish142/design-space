import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Mic, PenLine, Square, TriangleAlert, Video } from "lucide-react";
import type { AnswerMode } from "../../boss.types";
import { clock, modeLabels } from "../../boss-data";
import type { PrepAnswer, PrepJob, ResumeClaim } from "../../prep.types";
import { followUpFor, goalLabels, isClear } from "../../prep-data";
import { PersonArt, VoiceWave } from "../boss/BossArt";
import { StudioScene } from "../fresh/StudioScene";

const modes = [["video", Video], ["voice", Mic], ["written", PenLine]] as const;

export function DefenceSession({ job, claim, mode, onMode, onBack, onFinish }: { job: PrepJob; claim: ResumeClaim; mode: AnswerMode; onMode: (mode: AnswerMode) => void; onBack: () => void; onFinish: (answers: PrepAnswer[]) => void }) {
  const [answers, setAnswers] = useState<PrepAnswer[]>([]);
  const [firstTry, setFirstTry] = useState<string>();
  const [text, setText] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const question = claim.questions[answers.length];
  const isFollowUp = firstTry !== undefined;
  const spoken = mode !== "written";
  const showBox = !spoken || text.length > 0;

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  function reset() {
    setText("");
    setSeconds(0);
    setRecording(false);
  }

  function submit() {
    const full = isFollowUp ? `${firstTry} ${text.trim()}` : text.trim();
    const clear = isClear(question, full);
    reset();
    if (!clear && !isFollowUp) return setFirstTry(full);
    const next = [...answers, { goal: question.goal, ask: question.ask, text: full, clear, followedUp: isFollowUp }];
    setFirstTry(undefined);
    if (next.length === claim.questions.length) return onFinish(next);
    setAnswers(next);
  }

  function stop() {
    setRecording(false);
    setText(isFollowUp ? question.better ?? question.sample : question.sample);
  }

  return (
    <div className="prep-session">
      <header className="prep-session-top">
        <button type="button" className="ih-text-link" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Interview Hub</button>
        <h1>Resume Defence</h1>
        <span>Question {answers.length + 1} of {claim.questions.length}</span>
      </header>
      <p className="prep-session-claim"><span>Your resume says</span><mark>{claim.text}</mark></p>
      <div className="prep-session-grid">
        <aside aria-labelledby="prep-evidence-title" data-design-id="prep-evidence" data-design-name="Evidence built so far">
          <h2 id="prep-evidence-title">Your evidence</h2>
          <ol>
            {claim.questions.map((item, index) => {
              const answer = answers[index];
              return <li key={item.goal} data-state={answer ? (answer.clear ? "clear" : "weak") : index === answers.length ? "now" : "later"}><i>{answer ? (answer.clear ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : <TriangleAlert size={14} aria-hidden="true" />) : index + 1}</i><div><strong>{goalLabels[item.goal]}</strong><span>{answer ? (answer.clear ? "Clear" : "Needs evidence") : index === answers.length ? "Answering now" : "Later"}</span></div></li>;
            })}
          </ol>
        </aside>
        <section className="prep-talk" aria-labelledby="prep-question" data-design-id="prep-talk" data-design-name="Interview question">
          <div className="prep-interviewer"><PersonArt tone={job.interviewer.tone} /><p><strong>{job.interviewer.name}, {job.interviewer.job.toLowerCase()}</strong><span>Fictional interviewer</span></p></div>
          {isFollowUp && <div className="prep-earlier"><p>{question.ask}</p><blockquote>{firstTry}</blockquote></div>}
          <h2 id="prep-question" aria-live="polite">{isFollowUp ? followUpFor(question.goal) : question.ask}</h2>
          <div className="prep-answer">
            <div className="boss-modes" role="group" aria-label="How to answer">{modes.map(([id, Icon]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => { onMode(id); reset(); }}><Icon size={15} aria-hidden="true" /> {modeLabels[id]}</button>)}</div>
            {showBox ? <textarea key={spoken ? "transcript" : "written"} aria-label={spoken ? "Transcript" : "Your answer"} placeholder="Answer as you would in the interview" value={text} onChange={event => setText(event.target.value)} />
              : <div className="prep-record boss-screen" data-recording={recording}>{mode === "video" ? <StudioScene /> : <VoiceWave />}<div><button type="button" className="boss-record" data-on={recording} onClick={() => recording ? stop() : setRecording(true)}>{recording ? <Square size={13} fill="currentColor" aria-hidden="true" /> : <span aria-hidden="true" />} {recording ? "Stop" : mode === "video" ? "Start video answer" : "Start voice answer"}</button><strong role="timer">{clock(seconds)}</strong></div></div>}
            <footer>
              <p>{spoken ? (showBox ? "Sample transcript. You can edit it." : "Design preview. Nothing is recorded.") : "Use a real example. Never invent results."}</p>
              <button type="button" className="prep-primary" disabled={!text.trim() || recording} onClick={submit}>Send answer <ArrowRight size={15} aria-hidden="true" /></button>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}
