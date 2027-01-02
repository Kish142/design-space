import type { CSSProperties } from "react";
import { Check, X } from "lucide-react";
import { ago, dayName, dayOfMonth, clock, initials, lower } from "../data/dates";
import type { PastPractice } from "../data/home-state";
import { currentJob, fitFor, interviewers } from "../data/jobs";
import { planFor, roundChecks, stepScreen } from "../data/plan";
import { Art } from "./Art";
import type { ArtName } from "./Art";
import { Icon, PlanCards, Section } from "./parts";
import { useHome } from "./home-context";

const stages = ["Applied", "Shortlisted", "Interviewing"];
const tones = ["violet", "teal", "blue"];

/** Cards for the applications. Choosing one makes the whole page fit that job. */
export function Applications() {
  const { state, selectJob, preview } = useHome();
  return (
    <section className="phh-apps" data-design-id="phh-applications" data-design-name="Your applications" data-design-tokens="--surface-card --violet-100 --teal-100 --info">
      <header>
        <div><h3>Your applications</h3><p>Choose one to make everything here fit that job</p></div>
        <button type="button" className="phh-link" onClick={() => preview("Job Applications")}>See all</button>
      </header>
      <ul className="phh-app-list">
        {state.jobs.slice(1).map((job, i) => {
          const chosen = state.current === i + 1;
          const stage = stages.indexOf(job.stage);
          return (
            <li key={job.company} className={chosen ? "phh-is-on" : undefined} data-tone={tones[i]}>
              <header><i>{initials(job.company)}</i><div><b>{job.role}</b><p>{job.company}</p></div></header>
              <div className="phh-stage"><span>{stages.map((name, at) => <i key={name} className={at <= stage ? "phh-is-filled" : undefined} />)}</span><em>{job.stage}</em></div>
              <footer>
                <p>Practise <b>{fitFor(job.role).skills.join(" and ")}</b></p>
                {chosen
                  ? <button type="button" className="phh-link" onClick={() => selectJob(0)}>Stop using</button>
                  : <button type="button" className="phh-btn-plain" aria-label={`Use this job: ${job.role} at ${job.company}`} onClick={() => selectJob(i + 1)}>Use this job</button>}
              </footer>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Practice that was left half-way. */
export function ContinueSection() {
  const { state, update, preview } = useHome();
  if (!state.unfinished.length) return null;
  return (
    <section className="phh-continue" data-design-id="phh-continue" data-design-name="Continue where you stopped" data-design-tokens="--surface-card --border-strong">
      <h3>Continue where you stopped</h3>
      <ul className="phh-continue-list">
        {state.unfinished.map(({ name, art, note, part }, i) => (
          <li key={name}>
            <i className="phh-art-tile"><Art name={art} /></i>
            <div><b>{name}</b><p>{note}</p><em className="phh-bar"><i style={{ width: `${part * 100}%` }} /></em></div>
            <button type="button" className="phh-btn-plain" onClick={() => preview("Continuing from here")}>Continue</button>
            <button type="button" className="phh-remove" aria-label={`Remove ${name}`} onClick={() => update(draft => { draft.unfinished.splice(i, 1); })}><Icon as={X} size={14} /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const pastArt: Record<PastPractice["kind"], ArtName> = { speak: "mic", check: "idea", mock: "chat", example: "note" };
const pastAction: Record<PastPractice["kind"], string> = { speak: "See feedback", check: "See result", mock: "See feedback", example: "Read it" };

export function RecentPractice() {
  const { state, preview } = useHome();
  const jobFor = ({ job }: PastPractice) => (state.jobs[job]?.round ? `, for ${state.jobs[job].role}` : "");
  return (
    <Section id="recent" title="Recent practice" note="Open any one to read its feedback or result">
      <ul className="phh-recent">
        {state.past.map(item => (
          <li key={item.name + item.date}>
            <i className="phh-art-tile"><Art name={pastArt[item.kind]} /></i>
            <div><b>{item.name}</b><p>{ago(item.date)}{jobFor(item)}</p></div>
            <em className={`phh-tag phh-is-${item.tone}`}>{item.result}</em>
            <button type="button" className="phh-btn-plain" onClick={() => preview("The result screen")}>{pastAction[item.kind]}</button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const arcPoint = (share: number) => {
  const angle = Math.PI * (1 + share);
  return `${(100 + 78 * Math.cos(angle)).toFixed(1)} ${(94 + 78 * Math.sin(angle)).toFixed(1)}`;
};

export function RoundReadiness() {
  const { state, preview } = useHome();
  const checks = roundChecks(state);
  const ready = checks.filter(check => check.ready).length;
  return (
    <Section id="readiness" title="Round readiness" note={`What the ${lower(interviewers[currentJob(state).round])} will check in this round`}>
      <div className="phh-readiness">
        <div className="phh-gauge">
          <svg viewBox="0 0 200 100" aria-hidden="true">
            {checks.map((check, i) => <path key={check.name} d={`M${arcPoint((i + 0.05) / checks.length)}A78 78 0 0 1 ${arcPoint((i + 0.95) / checks.length)}`} stroke={i < ready ? "#0B6B4F" : "#D5E3EE"} strokeWidth="15" fill="none" />)}
          </svg>
          <p><b>{ready} of {checks.length}</b>ready</p>
        </div>
        <ul style={{ "--n": checks.length } as CSSProperties}>
          {checks.map(({ name, note, ready: done, level, kind }) => (
            <li key={name} className={done ? "phh-is-met" : level === 1 ? "phh-is-starting" : level === 2 ? "phh-is-developing" : undefined}>
              <button type="button" onClick={() => preview(stepScreen[kind], kind === "check" ? `Check your ${name} level` : name)}><i>{done && <Icon as={Check} size={15} />}</i><b>{name}</b><em>{note}</em></button>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/** The plan ends with the interview itself. */
export function InterviewPlan() {
  const { state } = useHome();
  const { date, time, round, company } = currentJob(state);
  const steps = planFor(state);
  return (
    <Section id="plan" title="Plan until your interview" note={`${steps.filter(step => step.done).length} of 4 done, one small step at a time`}>
      <PlanCards steps={steps} end={{ day: dayName(date), title: round, note: `${time ? clock(time) : "Time not added"}, ${company}`, date: dayOfMonth(date) }} />
    </Section>
  );
}
