import { useEffect, useState } from "react";
import { ArrowRight, Lightbulb, Mic, PhoneOff, Square, ThumbsUp } from "lucide-react";
import { clock } from "../../boss-data";
import type { CharacterAction, Setup, StudioJob } from "../../studio.types";
import { levelLabels, quickFeedback, schedule, seatFor } from "../../studio-data";
import { VoiceWave } from "../boss/BossArt";
import { Interviewer } from "./Interviewer";
import { MomentRibbon } from "./StudioParts";

type Phase = "asked" | "speaking" | "answered";
/** How a character takes your answer. It follows the manner you chose, not how you look or sound. */
const reaction: Record<string, CharacterAction> = { friendly: "smiling", neutral: "nodding", tough: "doubting", quiet: "thinking" };
const mannerLead = { friendly: "Thank you. ", neutral: "", tough: "I'm not convinced yet. ", quiet: "Go on. " };

export function LiveInterview({ plain = false, job, setup, onLeave, onFinish }: { /** White room with the question on top (Design S). */ plain?: boolean; job: StudioJob; setup: Setup; onLeave: () => void; onFinish: () => void }) {
  const moments = job.moments.filter(moment => setup.momentIds.includes(moment.id));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("asked");
  const [shownWords, setShownWords] = useState(0);
  const [typed, setTyped] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [followed, setFollowed] = useState(false);
  const moment = moments[index];
  const follow = followed ? moment.followUp : undefined;
  const question = follow ? `${mannerLead[setup.manner ?? "neutral"]}${follow.ask}` : moment.question;
  const sample = follow ? follow.sample : moment.sample;
  const canFollow = setup.followUps && moment.followUp && !followed;
  const seat = seatFor(job, moment, setup.seatIds);
  const others = job.seats.filter(item => setup.seatIds.includes(item.id) && item.id !== seat.id);
  const words = sample.split(" ");
  const written = setup.mode === "written";
  const last = index === moments.length - 1;
  const tip = written ? quickFeedback(typed) : moment;
  const start = schedule(moments, setup.minutes)[index].start;

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (phase !== "speaking") return;
    const timer = window.setInterval(() => setShownWords(value => value + 1), 260);
    return () => window.clearInterval(timer);
  }, [phase]);

  function reset(followUp: boolean) {
    setFollowed(followUp);
    setPhase("asked");
    setShownWords(0);
    setTyped("");
  }

  function next() {
    if (canFollow) return reset(true);
    if (last) return onFinish();
    setIndex(index + 1);
    reset(false);
  }

  const caption = phase === "speaking" ? words.slice(0, shownWords).join(" ") : phase === "answered" ? (written ? typed : sample) : "";
  return (
    <div className="st st-live" data-plain={plain}>
      <header className="st-live-top"><h1>{setup.role || job.role}</h1><p>{levelLabels[setup.level]} · {setup.minutes} min{plain && !written && (setup.record ? " · Recording is on" : " · Recording is off")}</p><strong role="timer">{clock(start + seconds)}</strong></header>
      <MomentRibbon moments={moments} minutes={setup.minutes} current={moment.id} />
      <div className="st-live-grid">
        <section className="st-stage" data-setting={setup.setting ?? "call"} aria-label="Interview" data-design-id="st-stage" data-design-name="Interview stage">
          <div className="st-main-tile" data-talking={phase === "asked"}><Interviewer look={seat.look} name={seat.name} action={phase === "asked" ? "speaking" : phase === "speaking" ? "listening" : reaction[setup.manner ?? "neutral"]} /><span>{seat.name}, {seat.job}</span></div>
          <div className="st-side-tiles">
            {others.map(item => <div key={item.id}><Interviewer look={item.look} name={item.name} /><span>{item.name}</span></div>)}
            <div className="st-you" data-talking={phase === "speaking"}><b aria-hidden="true">AM</b><span>You</span></div>
          </div>
          <div className="st-caption">{follow && <p>Follow-up question</p>}<h2 aria-live="polite">{question}</h2></div>
        </section>
        <aside className="st-answer" data-design-id="st-answer" data-design-name="Your answer">
          {phase === "answered" && setup.tips ? (
            <div className="st-tips" role="status">
              <h2>Instant feedback</h2>
              <p><ThumbsUp size={17} aria-hidden="true" /><span><b>What worked</b>{tip.good}</span></p>
              <p><Lightbulb size={17} aria-hidden="true" /><span><b>Try next time</b>{tip.next}</span></p>
              {!written && <dl><div><dt>Pace</dt><dd>{moment.pace} words a minute</dd></div>{setup.mode === "video" && <div><dt>Looking at camera</dt><dd>{moment.camera}%</dd></div>}</dl>}
            </div>
          ) : phase === "answered" ? <div className="st-tips"><h2>Answer saved</h2><p><span>You will see your feedback at the end.</span></p></div> : <h2>{phase === "speaking" ? "Listening to you" : "Your turn"}</h2>}
          {written && phase === "asked" ? <textarea aria-label="Your answer" value={typed} placeholder="Type your answer" onChange={event => setTyped(event.target.value)} />
            : <div className="st-transcript">{phase === "asked" ? <p className="st-hint">{setup.level === "easy" ? `Hint: ${moment.next.charAt(0).toLowerCase()}${moment.next.slice(1)}` : "Take a breath, then answer in your own words."}</p> : <>{phase === "speaking" && <div className="boss-screen" data-recording="true"><VoiceWave /></div>}<blockquote>{caption}</blockquote></>}</div>}
          <footer>
            {phase === "asked" && (written ? <button type="button" className="st-primary" disabled={!typed.trim()} onClick={() => setPhase("answered")}>Send answer</button> : <button type="button" className="st-primary" onClick={() => setPhase("speaking")}><Mic size={16} aria-hidden="true" /> Start answering</button>)}
            {phase === "speaking" && <button type="button" className="st-primary" data-tone="stop" onClick={() => setPhase("answered")}><Square size={13} fill="currentColor" aria-hidden="true" /> Finish answer</button>}
            {phase === "answered" && <button type="button" className="st-primary" onClick={next}>{canFollow ? "Answer the follow-up" : last ? "See your report" : "Next question"} <ArrowRight size={16} aria-hidden="true" /></button>}
            <button type="button" className="st-leave" onClick={onLeave}><PhoneOff size={15} aria-hidden="true" /> Leave</button>
          </footer>
          <small>Design preview. {written ? "Feedback checks length and numbers only." : "Nothing is recorded. The answer shown is a sample."}</small>
        </aside>
      </div>
    </div>
  );
}
