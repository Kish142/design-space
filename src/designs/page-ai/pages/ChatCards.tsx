import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { Link } from "react-router";
import type { Row } from "../page-chat";

/** One change the chat can make on the page: what is there now, what it becomes, then apply or undo. */
export function ChangeCard({ before, after, why, applied, canApply, applyLabel, doneLabel, staleLabel, onApply, onUndo }: {
  before: string; after: string; why?: string; applied: boolean; canApply: boolean; applyLabel: string; doneLabel: string; staleLabel: string; onApply: () => void; /** Left out when undoing would also remove later work. */ onUndo?: () => void;
}) {
  return <div className="pc-edit">
    <dl><dt>Now</dt><dd>{before}</dd><dt>New</dt><dd data-new>{after}</dd></dl>
    {why && <p>{why}</p>}
    {applied ? <p className="pc-applied" role="status"><Check size={15} aria-hidden="true" /> {doneLabel} {onUndo && <button type="button" onClick={onUndo}>Undo</button>}</p>
      : canApply ? <button type="button" className="pc-apply" onClick={onApply}>{applyLabel}</button>
      : <p role="status">{staleLabel}</p>}
  </div>;
}

/** A message the user sends themselves. */
export function LetterCard({ text, open }: { text: string; /** Another place where the message can be changed and sent. */ open?: { label: string; onClick: () => void } }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = () => { void Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => setState("copied"), () => setState("failed")); };
  return <div className="pc-edit">
    <p className="pc-letter">{text}</p>
    <div className="pc-actions">{open && <button type="button" className="pc-apply" onClick={open.onClick}>{open.label}</button>}
    <button type="button" className="pc-apply" data-quiet={open ? true : undefined} onClick={copy}>{state === "copied" ? <><Check size={15} aria-hidden="true" /> Copied</> : <><Copy size={14} aria-hidden="true" /> Copy message</>}</button></div>
    {state === "failed" && <p role="status">Your browser blocked copying. Select the text and copy it.</p>}
  </div>;
}

/** Lines that lead somewhere: another page with `link`, or a place on this page with `onPick`. */
export function RowList({ rows, link, onPick }: { rows: Row[]; link?: (id: string) => string; onPick?: (id: string) => void }) {
  return <ul className="pc-jobs">{rows.map(({ id, label, note }) => {
    const line = <><span><strong>{label}</strong><small>{note}</small></span><ArrowRight size={16} aria-hidden="true" /></>;
    return <li key={id}>{link ? <Link to={link(id)}>{line}</Link> : <button type="button" onClick={() => onPick?.(id)}>{line}</button>}</li>;
  })}</ul>;
}
