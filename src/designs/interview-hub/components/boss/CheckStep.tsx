import { useState } from "react";
import { ArrowRight, Flag as FlagIcon } from "lucide-react";
import type { BossScenario, Flags } from "../../boss.types";
import { HelperBot, PersonArt } from "./BossArt";

export function SituationCard({ scenario }: { scenario: BossScenario }) {
  return (
    <aside className="boss-case" data-design-id="boss-case" data-design-name="Situation and facts">
      <div className="boss-person"><PersonArt tone={scenario.code ? "teal" : "rose"} upset={!scenario.code} /><p><strong>{scenario.person.name}</strong><span>{scenario.person.detail}</span></p></div>
      <blockquote>{scenario.person.message}</blockquote>
      <h2>{scenario.factsTitle}</h2>
      <dl>{scenario.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
    </aside>
  );
}

function FlagEditor({ scenario, lineId, flags, onSave, onRemove, onClose }: { scenario: BossScenario; lineId: string; flags: Flags; onSave: (reason: string, fix: string) => void; onRemove: () => void; onClose: () => void }) {
  const original = scenario.lines.find(line => line.id === lineId)?.text.trim() ?? "";
  const [reason, setReason] = useState(flags[lineId]?.reason ?? "");
  const [fix, setFix] = useState(flags[lineId]?.fix ?? original);
  return (
    <div className="boss-editor" id={`boss-editor-${lineId}`}>
      <fieldset><legend>What is wrong?</legend>{scenario.reasons.map(item => <button key={item} type="button" aria-pressed={reason === item} onClick={() => setReason(item)}>{item}</button>)}</fieldset>
      <label>Write it correctly<textarea rows={scenario.code ? 2 : 1} value={fix} spellCheck={!scenario.code} data-code={scenario.code} onChange={event => setFix(event.target.value)} /></label>
      <div>
        <button type="button" className="ihf-start" disabled={!reason} onClick={() => onSave(reason, fix.trim())}>Flag this line</button>
        {flags[lineId] ? <button type="button" className="ih-text-link" onClick={onRemove}>Remove flag</button> : <button type="button" className="ih-text-link" onClick={onClose}>Cancel</button>}
        {!reason && <span>Choose what is wrong first.</span>}
      </div>
    </div>
  );
}

export function CheckStep({ scenario, flags, onFlags, onDone }: { scenario: BossScenario; flags: Flags; onFlags: (flags: Flags) => void; onDone: () => void }) {
  const [openId, setOpenId] = useState<string>();
  const count = Object.keys(flags).length;

  function remove(id: string) {
    onFlags(Object.fromEntries(Object.entries(flags).filter(([key]) => key !== id)));
    setOpenId(undefined);
  }

  return (
    <div className="boss-check">
      <SituationCard scenario={scenario} />
      <section className="boss-draft" aria-labelledby="boss-draft-title" data-design-id="boss-draft" data-design-name="AI helper's work">
        <HelperBot className="boss-peek" />
        <header><h2 id="boss-draft-title">{scenario.draftTitle}</h2><p>Written by your AI helper</p></header>
        <ol data-code={scenario.code}>
          {scenario.lines.map((line, index) => (
            <li key={line.id} data-open={openId === line.id} data-flagged={Boolean(flags[line.id])}>
              <button type="button" className="boss-line" aria-expanded={openId === line.id} aria-controls={`boss-editor-${line.id}`} onClick={() => setOpenId(openId === line.id ? undefined : line.id)} data-design-id={`boss-line-${line.id}`}>
                <i aria-hidden="true">{index + 1}</i><span>{line.text}</span>
                {flags[line.id] ? <em><FlagIcon size={13} fill="currentColor" aria-hidden="true" /> {flags[line.id].reason}</em> : <small>Flag</small>}
              </button>
              {openId === line.id && <FlagEditor scenario={scenario} lineId={line.id} flags={flags} onSave={(reason, fix) => { onFlags({ ...flags, [line.id]: { reason, fix } }); setOpenId(undefined); }} onRemove={() => remove(line.id)} onClose={() => setOpenId(undefined)} />}
            </li>
          ))}
        </ol>
        <footer>
          <p aria-live="polite"><strong>{count === 0 ? "No lines flagged yet" : `${count} ${count === 1 ? "line" : "lines"} flagged`}</strong><span>Flagging a correct line costs 1 mark.</span></p>
          <button type="button" className="ihf-start" onClick={onDone}>I've checked it <ArrowRight size={16} aria-hidden="true" /></button>
        </footer>
      </section>
    </div>
  );
}
