import { useEffect, useState } from "react";
import { ArrowLeft, Check as Tick, ChevronRight, Mic, MicOff, Trash2, Volume2, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { dayName, stopwatch, today, yesterday } from "../data/dates";
import type { Answer, Example } from "../data/skills";
import { feedbackFor, nextResult, partsFor } from "../data/speaking";
import type { Recording } from "../data/speaking";
import { useHome } from "./home-context";
import { Icon } from "./parts";
import { Split } from "./Split";
import { Transcript } from "./Transcript";

export type SpeakPhase = "ready" | "blocked" | "speaking" | "typing" | "checking" | "feedback";

type Props = {
  answer: Answer;
  examples: Example[];
  start?: SpeakPhase;
  /** All saved tries for this question, oldest first. */
  recordings: Recording[];
  change: (recordings: Recording[]) => void;
  /** Such as "Question 1 of 4". Only when the user came from the list. */
  place?: string;
  next?: () => void;
  back: { label: string; open: () => void };
};

/* The heights of the bars while the user speaks. */
const bars = Array.from({ length: 27 }, (_, i) => 14 + ((i * 37) % 11) * 5 * Math.sin(((i + 1) / 28) * Math.PI));

/** The user's saved tries. Pressing one opens its transcript and feedback. */
function Recordings({ recordings, open, remove, shown }: { recordings: Recording[]; open: (id: number) => void; remove: (id: number) => void; shown?: number }) {
  const [asking, setAsking] = useState<number>();
  return (
    <section className="phv-tries" data-design-id="phv-tries" data-design-name="Your recordings" data-design-tokens="--success --warning">
      <h2>Your recordings</h2>
      <ul>{recordings.map(({ id, result, date, typed }, i) => (
        <li key={id}>
          {asking === id ? <><p>Delete this recording and its transcript?</p><button type="button" className="pht-line" onClick={() => remove(id)}>Delete</button><button type="button" className="pht-plain" onClick={() => setAsking(undefined)}>Keep</button></> : <>
            <button type="button" className="phv-try" aria-current={shown === id ? "true" : undefined} onClick={() => open(id)}><b>Try {i + 1}</b><span>{date === today ? "Today" : date === yesterday ? "Yesterday" : dayName(date)}{typed ? ", typed" : ""}</span><em data-look={result === "Clear" ? "right" : result === "Nearly there" ? "info" : "wrong"}>{result}</em><Icon as={ChevronRight} /></button>
            <button type="button" className="pht-plain" aria-label={`Delete try ${i + 1}`} onClick={() => setAsking(id)}><Icon as={Trash2} /></button>
          </>}
        </li>
      )).reverse()}</ul>
    </section>
  );
}

/** One interview question, answered out loud: get ready, speak, read the feedback and try again. */
export function SpeakingPractice({ answer, examples, start = "ready", recordings, change, place, next, back }: Props) {
  const { notify } = useHome();
  const { question, why } = answer;
  const [phase, setPhase] = useState(start);
  const [shown, setShown] = useState(recordings.at(-1)?.id);
  const [time, setTime] = useState(start === "speaking" ? 18 : 0);
  /* After the first try, and on a phone, the notes start closed. */
  const [notes, setNotes] = useState(() => !recordings.length && window.innerWidth > 760);
  const [live, setLive] = useState(true);
  const [text, setText] = useState("");
  useEffect(() => {
    if (phase !== "speaking") return;
    const timer = setInterval(() => setTime(now => now + 0.5), 500);
    return () => clearInterval(timer);
  }, [phase]);
  useEffect(() => {
    if (phase !== "checking") return;
    const timer = setTimeout(() => {
      const id = Math.max(0, ...recordings.map(item => item.id)) + 1;
      change([...recordings, { id, result: nextResult(recordings.at(-1)?.result), date: today, ...(text.trim() ? { typed: true, text: text.trim() } : {}) }]);
      setShown(id);
      setText("");
      setPhase("feedback");
    }, 1400);
    return () => clearTimeout(timer);
  }, [phase, recordings, change, text]);
  useEffect(() => { document.querySelectorAll(".pht-split, .pht-split > section").forEach(side => side.scrollTo(0, 0)); }, [phase, shown]);

  const index = recordings.findIndex(({ id }) => id === shown);
  const recording = phase === "feedback" ? recordings[index] : undefined;
  const before = recordings[index - 1]?.result;
  const feedback = recording && feedbackFor(answer, examples, recording.result, before !== undefined && before !== "Clear");
  const isLast = index === recordings.length - 1;
  const three = partsFor(answer, examples);
  const written = three.some(({ note }) => note);
  const heard = feedbackFor(answer, examples, nextResult(recordings.at(-1)?.result)).text.split(" ").slice(0, Math.floor(time * 2)).join(" ");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const begin = () => { setText(""); setTime(0); setPhase("speaking"); };
  const hear = () => {
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(question);
    voice.lang = "en-US";
    speechSynthesis.speak(voice);
  };
  const list = recordings.length > 0 && <Recordings recordings={recordings} shown={recording?.id} open={id => { setShown(id); setPhase("feedback"); }}
    remove={id => {
      const left = recordings.filter(item => item.id !== id);
      change(left);
      if (id === shown) { setShown(left.at(-1)?.id); if (!left.length) setPhase("ready"); }
      notify("Recording deleted");
    }} />;
  const again = (main: boolean) => <button type="button" className={main ? "pht-main" : "pht-plain"} onClick={() => setPhase("ready")}>{main ? "Try again" : "Say it again"}</button>;
  const goOn = (main: boolean) => <button type="button" className={main ? "pht-main" : "pht-plain"} onClick={next ?? back.open}>{next ? "Next question" : `Back to ${back.label}`}</button>;

  return (
    <ApplicationLayout activeItem="interview-hub">
      <div className="pht phv" data-design-id="phv-practice" data-design-name="Speaking practice" data-design-tokens="--surface-card --primary">
        <header className="pht-head" data-design-id="pht-head" data-design-name="Practice bar" data-design-tokens="--primary"><button type="button" className="pht-plain" onClick={back.open}><Icon as={ArrowLeft} size={17} />{back.label}</button><b>Practise your answers</b>{place && <span className="phv-place">{place}</span>}</header>
        {recording && feedback ? <Split
          question={<>
            <small>{question}</small>
            <h1 className="pht-level">{recording.result}</h1>
            <p className="pht-lead">{feedback.summary}{before && before !== recording.result ? ` Last time: ${before.toLowerCase()}.` : ""}</p>
            <ul className="phv-points">{feedback.points.map(({ name, done }) => <li key={name}><i data-look={done ? "right" : "wrong"}><Icon as={done ? Tick : X} size={14} /></i>{name}<em data-look={done ? "right" : "wrong"}>{done ? "You said it" : "Missing"}</em></li>)}</ul>
            <div className="pht-row">{isLast && recording.result === "Clear" ? <>{goOn(true)}{again(false)}</> : <>{again(true)}{goOn(false)}</>}</div>
            {list}
          </>}
          answers={<>
            {feedback.fix && <div className="phv-box" data-look="wrong"><b>{feedback.fix.title}</b><p>{feedback.fix.help}</p></div>}
            <div className="phv-box"><b>What went well</b><p>{feedback.good}</p></div>
            <Transcript key={recording.id} recording={recording} feedback={feedback} correct={corrected => { change(recordings.map(item => (item.id === recording.id ? { ...item, text: corrected } : item))); notify("Transcript saved"); }} />
            {!recording.typed && <dl><div><dt>Length</dt><dd>{stopwatch(feedback.seconds)}. {feedback.length}</dd></div><div><dt>Extra words</dt><dd>{feedback.extra}</dd></div></dl>}
          </>}
        /> : <Split
          question={<>
            <small>{why}</small>
            <h1>{question}</h1>
            <button type="button" className="pht-line phv-hear" onClick={hear}><Icon as={Volume2} size={17} />Hear the question</button>
            <section className="phv-notes" data-hidden={notes ? undefined : ""}>
              <div className="pht-between"><h2>{written ? "Your notes" : "What to say"}</h2><button type="button" className="pht-plain" aria-expanded={notes} onClick={() => setNotes(!notes)}>{notes ? "Hide" : "Show"}</button></div>
              {notes ? <dl>{three.map(({ name, hint, note }) => <div key={name}><dt>{name}</dt><dd>{note ?? hint}</dd></div>)}</dl> : <p>Try it without notes, like in a real interview.</p>}
            </section>
            {phase === "ready" && list}
          </>}
          answers={phase === "typing" ? <>
            <h2>Type your answer</h2>
            <textarea aria-label="Your answer" placeholder="Write it the way you would say it" value={text} onChange={event => setText(event.target.value)} />
            <p className="phv-count">{words} {words === 1 ? "word" : "words"}. About 130 words is 1 minute</p>
            <div className="pht-row"><button type="button" className="pht-main" disabled={!words} onClick={() => setPhase("checking")}>Get feedback</button><button type="button" className="pht-plain" onClick={() => { setText(""); setPhase("ready"); }}><Icon as={Mic} size={17} />Speak instead</button></div>
          </> : <div className="phv-mic" data-phase={phase}>
            {phase === "ready" && <>
              <button type="button" className="phv-round" aria-label="Start speaking" onClick={begin}><Mic size={38} aria-hidden="true" /></button>
              <h2>Press and start speaking</h2><p>Aim for about 1 minute. Say it in your own words.</p>
              <button type="button" className="pht-plain" onClick={() => setPhase("typing")}>I can’t speak now. Type instead</button>
              <p className="phv-safe">We save your recording and the transcript, so you can come back to them. You can delete them at any time.</p>
            </>}
            {phase === "speaking" && <>
              <div className="phv-wave" aria-hidden="true">{bars.map((height, i) => <i key={i} style={{ height, animationDelay: `${((i * 7) % 10) * -0.13}s` }} />)}</div>
              <strong role="timer">{stopwatch(Math.floor(time))}</strong>
              <p>{time < 45 ? "We are listening" : time < 90 ? "Good length. Finish when you are ready" : "Try to finish soon"}</p>
              <div className="pht-row"><button type="button" className="pht-main" onClick={() => setPhase("checking")}>Finish</button><button type="button" className="pht-plain" onClick={() => setTime(0)}>Start again</button></div>
              <section className="phv-live" aria-label="Live transcript"><div className="pht-between"><h2>Transcript</h2><button type="button" className="pht-plain" aria-expanded={live} onClick={() => setLive(!live)}>{live ? "Hide" : "Show"}</button></div>{live && <p><span>{heard || "Your words show here while you speak."}</span></p>}</section>
            </>}
            {phase === "blocked" && <>
              <span className="phv-round" data-off=""><MicOff size={36} aria-hidden="true" /></span>
              <h2>We can’t use your microphone</h2><p>Press the lock next to the web address, allow the microphone, and try again.</p>
              <div className="pht-row"><button type="button" className="pht-main" onClick={begin}>Try again</button><button type="button" className="pht-plain" onClick={() => setPhase("typing")}>Type instead</button></div>
            </>}
            {phase === "checking" && <div role="status"><span className="phv-dots" aria-hidden="true"><i /><i /><i /></span><h2>Reading your answer</h2><p>This takes a few seconds.</p></div>}
          </div>}
        />}
      </div>
    </ApplicationLayout>
  );
}
