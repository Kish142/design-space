import { useState } from "react";
import { BadgeCheck, CircleDashed, Eye, FileText, Link2, Lock, Mic, Play, ShieldAlert } from "lucide-react";
import type { Proof, ProofProfile, ResumeLine } from "../../boss.types";
import { modeLabels } from "../../boss-data";
import { StudioScene } from "../fresh/StudioScene";
import type { Preview } from "../HubShell";

function ProofMedia({ proof, onPlay }: { proof: Proof; onPlay: () => void }) {
  return (
    <button type="button" className="proof-media" data-mode={proof.mode} onClick={onPlay} aria-label={`Open ${modeLabels[proof.mode].toLowerCase()} proof: ${proof.title}`}>
      {proof.mode === "video" ? <StudioScene /> : proof.mode === "voice" ? <Mic size={54} strokeWidth={1.3} aria-hidden="true" /> : <FileText size={54} strokeWidth={1.3} aria-hidden="true" />}
      <span>{proof.mode === "written" ? <Eye size={14} aria-hidden="true" /> : <Play size={13} fill="currentColor" aria-hidden="true" />} {modeLabels[proof.mode]} · {proof.length}</span>
    </button>
  );
}

function ProofPanel({ line, employer, onShare, preview }: { line: ResumeLine; employer: boolean; onShare: (shared: boolean) => void; preview: Preview }) {
  const { proof } = line;
  if (!proof) return (
    <aside className="proof-panel" data-empty="true">
      <CircleDashed size={46} strokeWidth={1.4} aria-hidden="true" /><h2>{employer ? "No proof shared" : "Not proven yet"}</h2>
      <p>{employer ? "The candidate has not shared any work for this line." : "Do a short practice task that shows this skill. Your best attempt becomes the proof."}</p>
      {!employer && <button type="button" className="ihf-start" onClick={() => preview("Prove this line")}>Prove it</button>}
    </aside>
  );
  return (
    <aside className="proof-panel" aria-labelledby="proof-panel-title" data-design-id="proof-panel" data-design-name="Proof">
      <ProofMedia proof={proof} onPlay={() => preview(proof.title, "The proof player is not designed yet.")} />
      <h2 id="proof-panel-title">{proof.title}</h2>
      <p>{proof.summary}</p>
      <p className="proof-date">Practised on {proof.date}</p>
      {!employer && (
        <fieldset>
          <legend>Who can see this proof?</legend>
          <button type="button" aria-pressed={!proof.shared} onClick={() => onShare(false)}><Lock size={14} aria-hidden="true" /> Only me</button>
          <button type="button" aria-pressed={proof.shared} onClick={() => onShare(true)}><Link2 size={14} aria-hidden="true" /> People with my link</button>
        </fieldset>
      )}
      <div className="proof-identity"><ShieldAlert size={17} aria-hidden="true" /><span>Identity not checked yet</span>{!employer && <button type="button" className="ih-text-link" onClick={() => preview("Identity check")}>Check now</button>}</div>
    </aside>
  );
}

export function ProofResume({ profile, earned, preview }: { profile: ProofProfile; earned?: ResumeLine; preview: Preview }) {
  const [lines, setLines] = useState(() => earned ? [earned, ...profile.lines] : profile.lines);
  const [selectedId, setSelectedId] = useState(lines[0].id);
  const [employer, setEmployer] = useState(false);
  const visible = lines.map(line => employer && !line.proof?.shared ? { ...line, proof: undefined } : line);
  const selected = visible.find(line => line.id === selectedId) ?? visible[0];
  const proven = visible.filter(line => line.proof).length;

  return (
    <div className="proof-page">
      <section className="proof-sheet" aria-labelledby="proof-name" data-design-id="proof-sheet" data-design-name="Proof Resume">
        <header>
          <div><h2 id="proof-name">Alex Morgan</h2><p>{profile.headline} · {profile.place}</p></div>
          <div className="proof-count"><strong>{proven}<small> of {lines.length}</small></strong><span>lines proven</span></div>
        </header>
        <div className="proof-segments" aria-hidden="true">{[...visible].sort((a, b) => Number(Boolean(b.proof)) - Number(Boolean(a.proof))).map(line => <i key={line.id} data-on={Boolean(line.proof)} />)}</div>
        <ul>
          {visible.map(line => (
            <li key={line.id}>
              <button type="button" aria-pressed={line.id === selected.id} data-proven={Boolean(line.proof)} onClick={() => setSelectedId(line.id)} data-design-id={`proof-line-${line.id}`}>
                {line.proof ? <BadgeCheck size={22} aria-hidden="true" /> : <CircleDashed size={22} aria-hidden="true" />}
                <span><strong>{line.text}</strong><em>{line.proof ? `${modeLabels[line.proof.mode]} proof, ${line.proof.length}` : employer ? "No proof shared" : "Not proven yet"}</em></span>
                {line.proof?.isNew && !employer && <b>New</b>}
              </button>
            </li>
          ))}
        </ul>
        <footer>
          <button type="button" className="ihf-pill" aria-pressed={employer} onClick={() => setEmployer(!employer)}><Eye size={15} aria-hidden="true" /> {employer ? "Back to my view" : "View as employer"}</button>
          {!employer && <button type="button" className="ihf-start" onClick={() => preview("Share link")}><Link2 size={16} aria-hidden="true" /> Share resume</button>}
        </footer>
      </section>
      <ProofPanel line={selected} employer={employer} preview={preview} onShare={shared => setLines(current => current.map(line => line.id === selected.id && line.proof ? { ...line, proof: { ...line.proof, shared } } : line))} />
    </div>
  );
}
