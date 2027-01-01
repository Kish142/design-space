import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** One change the chat can make on the page: what is there now, what it becomes, then apply or undo. */
export function ChangeCard({ before, after, why, applied, canApply, applyLabel, doneLabel, staleLabel, onApply, onUndo }: {
  before: string; after: string; why?: string; applied: boolean; canApply: boolean; applyLabel: string; doneLabel: string; staleLabel: string; onApply: () => void; onUndo: () => void;
}) {
  return <div className="pc-edit">
    <dl><dt>Now</dt><dd>{before}</dd><dt>New</dt><dd data-new>{after}</dd></dl>
    {why && <p>{why}</p>}
    {applied ? <p className="pc-applied" role="status"><Check size={15} aria-hidden="true" /> {doneLabel} <button type="button" onClick={onUndo}>Undo</button></p>
      : canApply ? <button type="button" className="pc-apply" onClick={onApply}>{applyLabel}</button>
      : <p role="status">{staleLabel}</p>}
  </div>;
}

/** A message the user sends themselves. */
export function LetterCard({ text }: { text: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  const copy = () => { void Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => setState("copied"), () => setState("failed")); };
  return <div className="pc-edit">
    <p className="pc-letter">{text}</p>
    <button type="button" className="pc-apply" onClick={copy}>{state === "copied" ? <><Check size={15} aria-hidden="true" /> Copied</> : <><Copy size={14} aria-hidden="true" /> Copy message</>}</button>
    {state === "failed" && <p role="status">Your browser blocked copying. Select the text and copy it.</p>}
  </div>;
}
