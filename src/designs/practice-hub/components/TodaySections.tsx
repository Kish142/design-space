import { Check, ChevronRight, MessagesSquare } from "lucide-react";
import { Art } from "./Art";
import { useHome } from "./home-context";
import { Icon, Section } from "./parts";

const questions = [
  { topic: "React, props", question: "Can a component change its own props?", answer: "No. Props come from the parent. To change something, use state or ask the parent." },
  { topic: "HTML & CSS, accessibility", question: "Why use a real button, not a styled box?", answer: "A button works with the keyboard and screen readers without extra work." },
  { topic: "JavaScript, closures", question: "What is a closure?", answer: "A function that remembers the values around it, even after the outer function has finished." },
];

/** Three cards that open with a press. */
export function LastLook() {
  const { state, update } = useHome();
  return (
    <Section id="last-look" title="One last look" note="Three topics that needed practice. Press a card to see the answer.">
      <ul className="phh-flip">
        {questions.map(({ topic, question, answer }, i) => (
          <li key={topic}>
            <button type="button" aria-expanded={state.opened[i]} onClick={() => update(draft => { draft.opened[i] = !draft.opened[i]; })}>
              <small>{topic}</small><b>{question}</b>
              {state.opened[i] ? <p>{answer}</p> : <em>See the answer <Icon as={ChevronRight} size={14} /></em>}
            </button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const checks = ["I know who I’m meeting, and where", "My resume is open or printed", "I have two questions to ask them", "My phone is on silent"];
const toAsk = ["What would a good first three months look like?", "How does the team decide what to work on next?", "What happens after this round?"];
const example = [
  ["Situation", "Bugs from wrong data types reached customers."],
  ["Task", "Move the product pages without stopping releases."],
  ["Action", "Planned it in slices, moved checkout first and reviewed changes."],
  ["Result", "Finished in eleven weeks with no release delayed."],
];

export function BeforeYouGoIn() {
  const { state, update } = useHome();
  return (
    <div className="phh-split phh-split-even">
      <section className="phh-card phh-checklist" data-design-id="phh-checklist" data-design-name="Before you go in" data-design-tokens="--surface-card --primary">
        <header><div><h3>Before you go in</h3><p>Tick each one when it is ready</p></div></header>
        <ul className="phh-checks">
          {checks.map((name, i) => <li key={name}><label><input type="checkbox" checked={state.checklist[i]} onChange={() => update(draft => { draft.checklist[i] = !draft.checklist[i]; })} /><span><Icon as={Check} size={14} /></span>{name}</label></li>)}
        </ul>
        <h3 className="phh-subhead">Questions you can ask them</h3>
        <ul className="phh-ask-list">{toAsk.map(question => <li key={question}><Icon as={MessagesSquare} size={18} /><p>“{question}”</p></li>)}</ul>
      </section>
      <aside>
        <section className="phh-side-card phh-example" data-design-id="phh-example" data-design-name="Your example to remember" data-design-tokens="--surface-card --primary-300">
          <Art name="note" /><h3>Your example to remember</h3><p className="phh-from-note">Moving a codebase to TypeScript</p>
          <dl>{example.map(([name, text]) => <div key={name}><i>{name[0]}</i><span><dt>{name}</dt><dd>{text}</dd></span></div>)}</dl>
        </section>
      </aside>
    </div>
  );
}
