import { useState } from "react";
import { Check, Mic } from "lucide-react";
import { TextAreaField } from "../../../design-system/forms/FormControls";
import { parts, partsDone } from "../data/skills";
import type { Example, ExampleParts } from "../data/skills";
import { Art } from "./Art";
import { Icon } from "./parts";

const state = (example: Example) => (partsDone(example) === 3 ? "Ready to use" : partsDone(example) ? `${partsDone(example)} of 3 parts` : "Not started");

type Props = { /** The example to open first. */ start?: number; examples: Example[]; save: (index: number, parts: ExampleParts) => void; tell: (index: number) => void; speak: () => void };

/** Real moments from the user's work, in three short parts. ResKit asks and sorts, and the user always writes the facts. */
export function MyExamples({ start, examples, save, tell, speak }: Props) {
  const first = examples.findIndex(example => partsDone(example) < 3);
  const [at, setAt] = useState(start ?? Math.max(0, first));
  const [draft, setDraft] = useState<ExampleParts>();
  const example = examples[at];
  const ready = examples.filter(item => partsDone(item) === 3).length;
  const done = partsDone(example);
  const editing = draft ?? (done < 3 ? { happened: example.happened, did: example.did, result: example.result } : undefined);
  const open = (index: number) => { setAt(index); setDraft(undefined); };
  return (
    <div className="phh-card phs-examples" data-design-id="phs-examples" data-design-name="My examples" data-design-tokens="--surface-card --info-300 --primary">
      <aside>
        <header><h3>My examples</h3><p>{ready ? `${ready} of 5 ready. ` : ""}Five examples answer most “Tell me about a time” questions.</p></header>
        <ul>
          {examples.map((item, i) => (
            <li key={item.name}><button type="button" aria-pressed={i === at} onClick={() => open(i)}>
              <i data-parts={partsDone(item)}>{partsDone(item) === 3 && <Icon as={Check} size={13} />}</i><span><b>{item.name}</b><small>{state(item)}</small></span>
            </button></li>
          ))}
        </ul>
      </aside>
      <div className="phs-example">
        <header><Art name="note" /><div><h2>{example.name}</h2><p>Answers “{example.questions[0]}”</p></div></header>
        {editing ? (
          <>
            <div className="phs-hint"><b>Need an idea?</b><p>{example.hint}</p></div>
            {parts.map(([part, label, help]) => <TextAreaField key={`${at}-${part}`} id={`example-${part}`} label={label} placeholder={help} rows={2} value={editing[part]} onChange={event => setDraft({ ...editing, [part]: event.target.value })} />)}
            <footer>
              <button type="button" className="phh-btn-main" disabled={!draft} onClick={() => { if (draft) save(at, draft); setDraft(undefined); }}>Save</button>
              <button type="button" className="phh-btn-plain" onClick={speak}><Icon as={Mic} />Speak instead</button>
              {draft && done === 3 && <button type="button" className="phh-link" onClick={() => setDraft(undefined)}>Cancel</button>}
            </footer>
          </>
        ) : (
          <>
            <ol className="phs-parts">{parts.map(([part, label]) => <li key={part}><b>{label}</b><p>{example[part]}</p></li>)}</ol>
            <div className="phs-works"><b>Use it for</b><ul>{example.questions.map(question => <li key={question}>{question}</li>)}</ul></div>
            <footer>
              <button type="button" className="phh-btn-main" onClick={() => tell(at)}>{example.told ? "Practise it again, 1 min" : "Practise telling it, 1 min"}</button>
              <button type="button" className="phh-btn-plain" onClick={() => setDraft({ happened: example.happened, did: example.did, result: example.result })}>Edit</button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
