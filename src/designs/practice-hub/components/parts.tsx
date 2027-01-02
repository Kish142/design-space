import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Check, Clock } from "lucide-react";
import { stepScreen } from "../data/plan";
import type { PlanStep } from "../data/plan";
import { Art } from "./Art";
import { useHome } from "./home-context";

export const Icon = ({ as: Glyph, size = 16 }: { as: LucideIcon; size?: number }) => (
  <span className="phh-icon" style={{ width: size, height: size }}><Glyph size={size} strokeWidth={Glyph === Check ? 2.6 : 2} aria-hidden="true" /></span>
);

export function Section({ id, title, note, aside, children }: { id: string; title: string; note?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="phh-card phh-section" data-design-id={`phh-${id}`} data-design-name={title} data-design-tokens="--surface-card --border-strong">
      <header><div><h3>{title}</h3>{note && <p>{note}</p>}</div>{aside}</header>
      {children}
    </section>
  );
}

/** Steps as cards on a line of days. The next one is green. An interview can close the line. */
export function PlanCards({ steps, end }: { steps: PlanStep[]; end?: { day: string; title: string; note: string; date: number } }) {
  const { preview } = useHome();
  const next = steps.find(step => !step.done);
  return (
    <ol className={`phh-plan ${end ? "phh-is-five" : ""}`}>
      {steps.map(step => (
        <li key={step.id} className={step === next ? "phh-is-next" : step.done ? "phh-is-finished" : undefined}>
          <div className="phh-plan-day"><i>{step.done && <Icon as={Check} size={10} />}</i>{step.done ? "Done" : step.when}</div>
          <article>
            <Art name={step.art} />
            <h4>{step.name}</h4>
            <p>{step.why}</p>
            <footer>
              <span><Icon as={Clock} size={14} /> {step.minutes} min</span>
              {step === next && <button type="button" className="phh-btn-plain" onClick={() => preview(stepScreen[step.kind], step.name)}>Start</button>}
              {step.done && <button type="button" className="phh-link" onClick={() => preview("The result screen")}>See result</button>}
            </footer>
          </article>
        </li>
      ))}
      {end && (
        <li className="phh-is-interview">
          <div className="phh-plan-day"><i />{end.day}</div>
          <article><Art name="calendar" day={end.date} /><h4>{end.title}</h4><p>{end.note}</p></article>
        </li>
      )}
    </ol>
  );
}
