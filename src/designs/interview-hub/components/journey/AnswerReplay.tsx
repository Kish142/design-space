import { useEffect, useState } from "react";
import { Pause, Play, Trash2 } from "lucide-react";
import { clock } from "../../boss-data";
import type { Moment } from "../../studio.types";
import { countFillers, countHedges, splitFillers } from "../../studio-data";

const bars = 72;

export function AnswerReplay({ moments }: { moments: Moment[] }) {
  const [id, setId] = useState(moments[1]?.id ?? moments[0].id);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [keep, setKeep] = useState(false);
  const [deleted, setDeleted] = useState<string[]>([]);
  const moment = moments.find(item => item.id === id) ?? moments[0];
  const words = moment.sample.split(" ");
  const seconds = Math.round((words.length / moment.pace) * 60);
  const word = Math.min(words.length - 1, Math.floor(at * words.length));
  const marks = words.map((text, index) => (countFillers(text) || countHedges(`${text} ${words[index + 1] ?? ""}`.replace(/[,.]/g, "")) ? index : -1)).filter(index => index >= 0);
  const second = drafts[moment.id] ?? "";
  const gone = deleted.includes(moment.id);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setAt(value => {
      if (value >= 1) { setPlaying(false); return 1; }
      return value + 0.1 / seconds;
    }), 100);
    return () => window.clearInterval(timer);
  }, [playing, seconds]);

  const stats = (text: string) => [text.split(/\s+/).filter(Boolean).length, countFillers(text), countHedges(text), text.match(/\d+(\.\d+)?/g)?.length ?? 0];
  const before = stats(moment.sample);
  const after = stats(second);

  return (
    <div className="ivj-replay">
      <nav aria-label="Answers" data-design-id="ivj-answers" data-design-name="Answers">
        {moments.map(item => <button key={item.id} type="button" aria-pressed={item.id === moment.id} onClick={() => { setId(item.id); setAt(0); setPlaying(false); }}><strong>{item.label}</strong><span>{item.question}</span></button>)}
      </nav>
      <div className="ivj-studio">
        <section className="ivj-player" aria-label="Replay" data-design-id="ivj-player" data-design-name="Player">
          <h2>{moment.question}</h2>
          <div className="ivj-wave">
            {Array.from({ length: bars }, (_, index) => <i key={index} data-played={index / bars < at} style={{ height: `${22 + Math.abs(Math.sin(index * 1.7 + moment.pace) * Math.cos(index * 0.37)) * 78}%` }} />)}
            {marks.map(index => <button key={index} type="button" style={{ left: `${(index / words.length) * 100}%` }} aria-label={`Jump to "${words[index]}"`} onClick={() => setAt(index / words.length)} />)}
          </div>
          <div className="ivj-controls">
            <button type="button" aria-label={playing ? "Pause" : "Play"} disabled={gone} onClick={() => { if (at >= 1) setAt(0); setPlaying(!playing); }}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
            <input type="range" min={0} max={1} step={0.01} value={Math.min(1, at)} aria-label="Position" onChange={event => setAt(Number(event.target.value))} />
            <span>{clock(Math.round(Math.min(1, at) * seconds))} / {clock(seconds)}</span>
          </div>
          <p>{words.map((text, index) => <span key={index} data-now={playing && index === word} data-mark={marks.includes(index)}>{text} </span>)}</p>
          <footer>
            <label><input type="checkbox" checked={keep} onChange={event => setKeep(event.target.checked)} /> Keep my recordings</label>
            <button type="button" disabled={gone} onClick={() => { setDeleted([...deleted, moment.id]); setPlaying(false); setAt(0); }}><Trash2 size={14} aria-hidden="true" /> {gone ? "Recording deleted" : "Delete this recording"}</button>
            <small>Sample playback with no sound. {keep ? "Recordings are kept until you delete them." : "Recordings are removed after this session."}</small>
          </footer>
        </section>
        <section className="st-card ivj-improve" aria-labelledby="ivj-improve-title" data-design-id="ivj-improve" data-design-name="Second attempt">
          <h2 id="ivj-improve-title">Say it better</h2><p>{moment.next}</p>
          <textarea aria-label="Your second attempt" rows={4} value={second} placeholder="Write your second attempt" onChange={event => setDrafts({ ...drafts, [moment.id]: event.target.value })} />
          <table>
            <thead><tr><th scope="col"><span className="ih-sr">Measure</span></th><th scope="col">First</th><th scope="col">Second</th></tr></thead>
            <tbody>{["Words", "Filler words", "Unsure phrases", "Numbers used"].map((label, index) => <tr key={label}><th scope="row">{label}</th><td>{before[index]}</td><td>{second ? after[index] : "–"}</td></tr>)}</tbody>
          </table>
          {splitFillers(second).length > 1 && <small>Your second attempt still has unsure or filler words.</small>}
        </section>
      </div>
    </div>
  );
}
