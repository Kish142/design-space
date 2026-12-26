import { useEffect, useState } from "react";
import { ArrowRight, Flag as FlagIcon, Mic, PenLine, RotateCcw, Square, Video } from "lucide-react";
import type { AnswerMode, BossScenario, Explanation, Flags } from "../../boss.types";
import { clock, modeLabels } from "../../boss-data";
import { StudioScene } from "../fresh/StudioScene";
import { PersonArt } from "./BossArt";

const modes = [["video", Video], ["voice", Mic], ["written", PenLine]] as const;
const limit = 60;
const wave = [18, 34, 52, 30, 64, 82, 46, 70, 96, 58, 38, 76, 100, 66, 42, 84, 54, 90, 62, 36, 72, 48, 80, 56, 30, 60, 40, 22];

export function ExplainStep({ scenario, flags, onBack, onDone }: { scenario: BossScenario; flags: Flags; onBack: () => void; onDone: (explanation: Explanation) => void }) {
  const [mode, setMode] = useState<AnswerMode>("video");
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [text, setText] = useState("");
  const recording = running && seconds < limit;
  const flagged = scenario.lines.filter(line => flags[line.id]);
  const ready = mode === "written" ? text.trim().length > 0 : seconds > 0 && !recording;

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  function pick(next: AnswerMode) {
    setMode(next);
    setRunning(false);
    setSeconds(0);
  }

  return (
    <div className="boss-explain">
      <aside className="boss-case" data-design-id="boss-notes" data-design-name="Lines you flagged">
        <div className="boss-person"><PersonArt tone="teal" /><p><strong>{scenario.code ? scenario.person.name : "Your manager"}</strong><span>Wants to know</span></p></div>
        <blockquote>{scenario.explainPrompt.replace(/^.*?“|”$/g, "")}</blockquote>
        <h2>Lines you flagged</h2>
        {flagged.length ? <ul className="boss-notes" data-code={scenario.code}>{flagged.map(line => <li key={line.id}><FlagIcon size={13} aria-hidden="true" /><span>{line.text.trim()}</span></li>)}</ul> : <p className="boss-muted">You flagged nothing. Explain why the work is ready to send.</p>}
        <button type="button" className="ih-text-link" onClick={onBack}>Change my flags</button>
      </aside>
      <section className="boss-recorder" aria-labelledby="boss-recorder-title" data-design-id="boss-recorder" data-design-name="Explain your changes">
        <header>
          <h2 id="boss-recorder-title">Explain it your way</h2>
          <div className="boss-modes" role="group" aria-label="How to answer">{modes.map(([id, Icon]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => pick(id)}><Icon size={15} aria-hidden="true" /> {modeLabels[id]}</button>)}</div>
        </header>
        {mode === "written" ? (
          <textarea className="boss-written" aria-label="Your explanation" placeholder="I changed the line about…" value={text} onChange={event => setText(event.target.value)} />
        ) : (
          <div className="boss-screen" data-mode={mode} data-recording={recording}>
            {mode === "video" ? <StudioScene /> : <div className="boss-wave" aria-hidden="true">{wave.map((height, index) => <i key={index} style={{ height: `${height}%`, animationDelay: `${index * -90}ms` }} />)}</div>}
            <strong role="timer">{clock(seconds)}<span> of {clock(limit)}</span></strong>
          </div>
        )}
        <footer>
          {mode === "written" ? <p className="boss-muted">Two or three sentences are enough.</p> : recording
            ? <button type="button" className="boss-record" data-on="true" onClick={() => setRunning(false)}><Square size={13} fill="currentColor" aria-hidden="true" /> Stop</button>
            : <button type="button" className="boss-record" onClick={() => { setSeconds(0); setRunning(true); }}>{seconds ? <RotateCcw size={15} aria-hidden="true" /> : <span aria-hidden="true" />} {seconds ? "Record again" : "Start recording"}</button>}
          {mode !== "written" && <p className="boss-muted">Design preview. Nothing is recorded.</p>}
          <button type="button" className="ihf-start" disabled={!ready} onClick={() => onDone({ mode, seconds, text })}>See my result <ArrowRight size={16} aria-hidden="true" /></button>
        </footer>
      </section>
    </div>
  );
}
