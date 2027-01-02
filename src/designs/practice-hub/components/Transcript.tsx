import { useEffect, useState } from "react";
import { Copy, Pause, Play } from "lucide-react";
import { stopwatch } from "../data/dates";
import type { feedbackFor, Recording } from "../data/speaking";
import { useHome } from "./home-context";
import { Icon } from "./parts";

/** Words such as "um" get a quiet mark. */
const Words = ({ text }: { text: string }) => <>{text.split(/(\bum\b)/i).map((bit, i) => (/^um$/i.test(bit) ? <span key={i} className="phv-um">{bit}</span> : bit))}</>;

/** Every word of one answer, with its times and marks. The user can listen, copy the text and correct a word. */
export function Transcript({ recording, feedback, correct }: { recording: Recording; feedback: ReturnType<typeof feedbackFor>; correct: (text: string) => void }) {
  const { notify } = useHome();
  const { lines, seconds } = feedback;
  const { typed, text } = recording;
  const whole = text ?? feedback.text;
  const [edit, setEdit] = useState<string>();
  const [at, setAt] = useState<number>();
  const playing = at !== undefined;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt(now => (now === undefined || now >= seconds ? undefined : now + 1)), 1000);
    return () => clearInterval(timer);
  }, [playing, seconds]);
  const now = playing ? lines.findLastIndex(line => line.at <= at) : -1;
  const play = () => { if (!playing) notify("This sample has no sound"); setAt(playing ? undefined : 0); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(whole); notify("Transcript copied"); } catch { notify("The browser did not allow copying"); }
  };
  return (
    <section className="phv-script" aria-label="Transcript" data-design-id="phv-script" data-design-name="Transcript" data-design-tokens="--surface-card --success-300 --warning-300">
      <header>
        <h2>Transcript</h2>
        {!typed && <button type="button" className="pht-plain" onClick={play}><Icon as={playing ? Pause : Play} size={15} />{playing ? `Stop, ${stopwatch(at)}` : `Listen, ${stopwatch(seconds)}`}</button>}
        <button type="button" className="pht-plain" onClick={() => void copy()}><Icon as={Copy} size={15} />Copy</button>
      </header>
      {edit !== undefined ? (
        <>
          <textarea aria-label="Correct the transcript" value={edit} onChange={event => setEdit(event.target.value)} />
          <div className="pht-row"><button type="button" className="pht-line" disabled={!edit.trim()} onClick={() => { correct(edit.trim()); setEdit(undefined); }}>Save</button><button type="button" className="pht-plain" onClick={() => setEdit(undefined)}>Cancel</button></div>
        </>
      ) : (
        <>
          {text !== undefined ? <p className="phv-text">{text}</p> : (
            <ol>{lines.map((line, i) => (
              <li key={line.at} data-now={i === now ? "" : undefined}><time>{stopwatch(line.at)}</time><p className="phv-text">{line.pieces.map((piece, n) => (typeof piece === "string" ? <Words key={n} text={piece} /> : <span key={n}><mark data-look={piece.good ? "right" : "wrong"}>{piece.text}</mark><em data-look={piece.good ? "right" : "wrong"}>{piece.note}</em></span>))}</p></li>
            ))}</ol>
          )}
          {!typed && <p className="phv-heard">Did we hear a word wrong? <button type="button" className="pht-plain" onClick={() => setEdit(whole)}>Fix it</button></p>}
        </>
      )}
    </section>
  );
}
