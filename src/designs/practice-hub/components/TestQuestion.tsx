import { Check as Tick, ExternalLink, X } from "lucide-react";
import { isRight } from "../data/checks";
import type { Kind, Question } from "../data/checks";
import { CodeLine } from "./Code";
import { Icon } from "./parts";

const hints: Record<Kind, string> = {
  one: "Choose one answer",
  many: "Choose every answer that is right",
  read: "Choose one answer",
  line: "Press one line of the code",
  gap: "Choose what goes in the empty line",
  order: "Press the steps in the right order",
};
const isCode = (text: string) => /^<|===|=>|^shape\.|;$/.test(text);

type Props = { question: Question; answer: number[]; /** Shows the right answer, after the test is finished. */ review: boolean };

/** How one option or line looks. During the test it never says what is right. */
function lookOf({ question: { kind, right }, answer, review }: Props, i: number) {
  const chosen = answer.includes(i);
  if (!review) return chosen ? "on" : undefined;
  if (kind === "order") return answer.indexOf(i) === right.indexOf(i) ? "right" : "wrong";
  return right.includes(i) ? "right" : chosen ? "wrong" : "off";
}

function noteOf(props: Props, i: number) {
  const { question: { kind }, answer, review } = props;
  const look = lookOf(props, i);
  if (!review) return "";
  if (kind === "order") return look === "wrong" && answer.includes(i) ? `You said ${answer.indexOf(i) + 1}` : "";
  if (answer.includes(i)) return "Your answer";
  return look !== "right" ? "" : kind === "line" ? "The mistake" : kind === "many" && answer.length ? "You missed this" : "Right answer";
}

/** The code of a question. In "find the mistake" each line is a button, and a gap shows the chosen line. */
function Code({ press, ...props }: Props & { press?: (line: number) => void }) {
  const { question, answer, review } = props;
  const filled = review ? question.right[0] : answer.at(0);
  return (
    <div className="pht-code" role={press ? "group" : undefined} aria-label={press ? "Lines of code" : undefined}>
      {(question.code ?? "").split("\n").map((line, i) => {
        const content = <><i aria-hidden="true">{i + 1}</i><code>{line.includes("____") ? <>{"  "}<span className="pht-gap" data-look={review ? "right" : filled === undefined ? undefined : "on"}>{filled === undefined ? " " : <CodeLine text={question.options[filled]} />}</span></> : <CodeLine text={line} />}</code></>;
        if (!press || !line.trim()) return <div key={i}>{content}</div>;
        const note = noteOf(props, i);
        return <button key={i} type="button" disabled={review} aria-pressed={answer.includes(i)} aria-label={`Line ${i + 1}: ${line.trim()}${note ? `. ${note}` : ""}`} data-look={lookOf(props, i)} onClick={() => press(i)}>{content}{note && <em>{note}</em>}</button>;
      })}
    </div>
  );
}

/** The left side: the question, its code, and after the test the reason with its source. */
export function TestAsk({ place, ...props }: Props & { place: string }) {
  const { question, answer, review } = props;
  const good = isRight(question, answer);
  return (
    <>
      <small>{place}<span>{question.topic}</span></small>
      <h1>{question.ask}</h1>
      {question.code && question.kind !== "line" && <Code {...props} />}
      {review && <div className="pht-why" data-look={good ? "right" : "wrong"} data-design-id="pht-why" data-design-name="Why" data-design-tokens="--surface-card --success"><b>{good ? "You got this right" : answer.length ? "Not quite" : "You did not answer this"}</b><p>{question.why}</p><a href={question.source[1]} target="_blank" rel="noreferrer">{question.source[0]}<Icon as={ExternalLink} size={13} /></a></div>}
    </>
  );
}

/** The right side: everything the user can press to answer. */
export function TestAnswers({ change, ...props }: Props & { change: (answer: number[]) => void }) {
  const { question: { kind, options, right }, answer, review } = props;
  const press = (i: number) => {
    const chosen = answer.includes(i);
    if (kind === "many") change(chosen ? answer.filter(other => other !== i) : [...answer, i]);
    /* Pressing a numbered step again takes back that step and the ones after it. */
    else if (kind === "order") change(chosen ? answer.slice(0, answer.indexOf(i)) : [...answer, i]);
    else change([i]);
  };
  const sign = (i: number) => {
    if (kind === "order") return (review ? right : answer).indexOf(i) + 1 || "";
    const look = lookOf(props, i);
    return look === "right" || (look === "on" && kind === "many") ? <Icon as={Tick} size={14} /> : look === "wrong" ? <Icon as={X} size={14} /> : "";
  };
  /* After the test, the steps show in the right order. */
  const shown = review && kind === "order" ? right : options.map((_, i) => i);
  return (
    <>
      <h2>{review ? "Answers" : hints[kind]}</h2>
      {kind === "line" ? <Code {...props} press={press} /> : (
        <div className="pht-options" role="group" aria-label="Answers">
          {shown.map(i => (
            <button key={options[i]} type="button" disabled={review} aria-pressed={answer.includes(i)} data-look={lookOf(props, i)} onClick={() => press(i)}>
              <i data-shape={kind === "many" ? "square" : kind === "order" ? "number" : undefined}>{sign(i)}</i>
              {isCode(options[i]) ? <code><CodeLine text={options[i]} /></code> : <span>{options[i]}</span>}
              {noteOf(props, i) && <em>{noteOf(props, i)}</em>}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
