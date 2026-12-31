import { useEffect, useState } from "react";
import { Check, Mic, Pause, Play, Trash2, WandSparkles } from "lucide-react";
import { clock } from "../../boss-data";
import type { Moment, StudioJob } from "../../studio.types";
import { countFillers, countHedges, paceRange, splitFillers } from "../../studio-data";
import "./explore.css";
import "./replay-review.css";

const BARS = 96;
type Recording = "session" | "kept" | "deleted";
type Mark = { word: number; length: number; text: string; filler: boolean };

/** Finds each filler or unsure phrase, and the word it starts on. */
function marksIn(text: string): Mark[] {
  let word = 0;
  return splitFillers(text).flatMap((part, index) => {
    const size = part.split(/\s+/).filter(item => /\w/.test(item)).length;
    const mark = index % 2 ? [{ word, length: size, text: part, filler: countFillers(part) > 0 }] : [];
    word += size;
    return mark;
  });
}
const withoutFillers = (text: string) => splitFillers(text).filter((_, index) => index % 2 === 0).join("").replace(/,\s*,/g, "").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ").trim();
const measures: { label: string; of: (text: string) => number }[] = [
  { label: "Filler words", of: countFillers },
  { label: "Unsure phrases", of: countHedges },
  { label: "Numbers used", of: text => text.match(/\d+(\.\d+)?/g)?.length ?? 0 },
];
const tooFast = (moment: Moment) => moment.pace > paceRange[1];
const fixesFor = (moment: Moment) => marksIn(moment.sample).length + (tooFast(moment) ? 1 : 0);

function Answer({ moment, asker, recording, onRecording, best, onBest, onAgain }: { moment: Moment; asker: string; recording: Recording; onRecording: (next: Recording) => void; best?: string; onBest: (text: string) => void; onAgain: () => void }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const gone = recording === "deleted";
  const keep = recording === "kept";
  const [second, setSecond] = useState(best ?? "");
  const words = moment.sample.split(" ");
  const seconds = Math.round((words.length / moment.pace) * 60);
  const marks = marksIn(moment.sample);
  const now = at > 0 && at < 1 ? Math.floor(at * words.length) : -1;
  const timeOf = (word: number) => clock(Math.round((word / words.length) * seconds));
  const saved = Boolean(best) && best === second.trim();

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setAt(value => Math.min(1, value + 0.1 / seconds)), 100);
    return () => window.clearInterval(timer);
  }, [playing, seconds]);
  const live = playing && at < 1;

  function toggle() {
    if (live) { setPlaying(false); return; }
    if (at >= 1) setAt(0);
    setPlaying(true);
  }

  return (
    <>
      <div className="rpl-main">
        <section className="rpl-card rpl-player" aria-labelledby="rpl-question" data-design-id="rpl-player" data-design-name="Player">
          <p>{asker} asked</p>
          <h3 id="rpl-question">{moment.question}</h3>
          <p className="rpl-words" data-live={now >= 0}>{words.map((text, index) => {
            const marked = marks.some(mark => index >= mark.word && index < mark.word + mark.length);
            return <span key={index} data-said={index <= now} data-now={index === now} data-mark={marked}>{text} </span>;
          })}</p>
          {gone ? <p className="rpl-gone">The recording is deleted. Your written answer is still here.</p> : <>
            <div className="rpl-sound">
              <button type="button" className="rpl-play" aria-label={live ? "Pause" : "Play"} onClick={toggle}>{live ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
              <div className="rpl-track">
                <div aria-hidden="true">{Array.from({ length: BARS }, (_, index) => <i key={index} data-played={index / BARS < at} style={{ height: `${20 + Math.abs(Math.sin(index * 1.7 + moment.pace) * Math.cos(index * 0.37)) * 80}%` }} />)}</div>
                <input type="range" min={0} max={1} step={0.01} value={at} aria-label="Position in the answer" aria-valuetext={clock(Math.round(at * seconds))} onChange={event => setAt(Number(event.target.value))} />
              </div>
              <span>{clock(Math.round(at * seconds))} / {clock(seconds)}</span>
            </div>
            <footer><label><input type="checkbox" checked={keep} onChange={event => onRecording(event.target.checked ? "kept" : "session")} /> Keep this recording</label><button type="button" onClick={() => { onRecording("deleted"); setPlaying(false); setAt(0); }}><Trash2 size={15} aria-hidden="true" /> Delete</button><small>{keep ? "Kept until you delete it." : "Removed when you leave."} This sample has no sound.</small></footer>
          </>}
        </section>

        <aside className="rpl-card rpl-notes" aria-label="Notes on this answer" data-design-id="rpl-notes" data-design-name="Notes">
          <h3>What worked</h3>
          <p>{moment.good}</p>
          <h3>{fixesFor(moment) ? "What to fix" : "What to try next"}</h3>
          <ul>
            {marks.map(mark => <li key={mark.word}><button type="button" disabled={gone} onClick={() => setAt(Math.max(0.01, mark.word / words.length))}><time>{timeOf(mark.word)}</time><span><strong>“{mark.text}”</strong>{mark.filler ? "Pause quietly instead." : "Say it directly."}</span></button></li>)}
            {tooFast(moment) && <li><div><time>All</time><span><strong>A little fast</strong>{moment.pace} words a minute. Aim for {paceRange[0]} to {paceRange[1]}.</span></div></li>}
            <li><div><time>Next</time><span><strong>Make it stronger</strong>{moment.next}</span></div></li>
          </ul>
        </aside>
      </div>

      <section className="rpl-card rpl-better" aria-labelledby="rpl-better-title" data-design-id="rpl-better" data-design-name="Second try">
        <header><h3 id="rpl-better-title">Now say it better</h3><button type="button" className="st-secondary" onClick={onAgain}><Mic size={16} aria-hidden="true" /> Answer out loud</button></header>
        <div>
          <div className="rpl-try">
            <label htmlFor="rpl-second">Your second try</label>
            <textarea id="rpl-second" rows={5} value={second} placeholder="Write your answer again" onChange={event => setSecond(event.target.value)} />
            <div>
              {marks.length > 0 && !second && <button type="button" className="st-secondary" onClick={() => setSecond(withoutFillers(moment.sample))}><WandSparkles size={16} aria-hidden="true" /> Start from my words, without the fillers</button>}
              {second.trim() && <button type="button" className="st-primary" disabled={saved} onClick={() => onBest(second.trim())}>{saved ? <><Check size={16} strokeWidth={3} aria-hidden="true" /> Saved as my best answer</> : "Save as my best answer"}</button>}
            </div>
          </div>
          <table>
            <thead><tr><th scope="col"><span className="ih-sr">What we count</span></th><th scope="col">First try</th><th scope="col">Second try</th></tr></thead>
            <tbody>{measures.map(item => <tr key={item.label}><th scope="row">{item.label}</th><td>{item.of(moment.sample)}</td><td>{second.trim() ? item.of(second) : "–"}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/** Go back to the last interview, one answer at a time: listen, see what to fix, and try again. */
export function ReplayReview({ job, onAgain }: { job: StudioJob; onAgain: (momentId: string) => void }) {
  const [id, setId] = useState(() => [...job.moments].sort((a, b) => a.rating - b.rating)[0].id);
  const [best, setBest] = useState<Record<string, string>>({});
  const [recordings, setRecordings] = useState<Record<string, Recording>>({});
  const moment = job.moments.find(item => item.id === id) ?? job.moments[0];
  const last = job.sessions[job.sessions.length - 1];
  const statusOf = (item: Moment) => { const fixes = fixesFor(item); return best[item.id] ? "Improved" : fixes ? `${fixes} ${fixes === 1 ? "thing" : "things"} to fix` : "Clear answer"; };
  return (
    <div className="exp rpl">
      <section aria-labelledby="rpl-title" data-design-id="rpl-answers" data-design-name="Answers">
        <header><h2 id="rpl-title">Go back to your last interview</h2><p>{last.title}, {last.date}. Choose an answer to hear it again.</p></header>
        <ul className="rpl-answers">{job.moments.map((item, index) => <li key={item.id}><button type="button" aria-pressed={item.id === moment.id} onClick={() => setId(item.id)}><i aria-hidden="true">{best[item.id] ? <Check size={18} strokeWidth={3} /> : index + 1}</i><span><strong>{item.label}</strong>{statusOf(item)}</span></button></li>)}</ul>
      </section>
      <Answer key={moment.id} moment={moment} asker={job.seats.find(seat => seat.id === moment.seatId)?.name ?? "They"} recording={recordings[moment.id] ?? "session"} onRecording={next => setRecordings(current => ({ ...current, [moment.id]: next }))} best={best[moment.id]} onBest={text => setBest(current => ({ ...current, [moment.id]: text }))} onAgain={() => onAgain(moment.id)} />
    </div>
  );
}
