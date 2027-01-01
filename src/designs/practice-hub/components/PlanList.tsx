import { useState } from "react";
import { Check, ChevronDown, Pencil, Plus } from "lucide-react";
import { daysText, hardest, roleText, unknownRound } from "../data/answers";
import type { Interview } from "../data/answers";
import { clock, dayName, dayOfMonth, daysLeft, formatDate, today } from "../data/dates";
import type { Job } from "../data/jobs";
import { interviewsOf, minutesOn, moveDays, openItems, shortDay, whenText } from "../data/schedule";
import type { PlanItem, PlanState } from "../data/schedule";
import { Art } from "./Art";
import type { ArtName } from "./Art";
import { InterviewForm } from "./InterviewForm";
import { Icon } from "./parts";

const companies = (state: PlanState, item: PlanItem) => item.jobs.map(index => state.jobs[index].company).join(" and ");
const forWhom = (state: PlanState, item: PlanItem) => (item.jobs.length ? `For ${companies(state, item)}` : item.why);

type NowStep = { art: ArtName; name: string; note: string; minutes: number; start: () => void };

/** The top card has one job: start the next step. */
export function PlanNow({ state, step, title, note, rest, plain, start }: { state: PlanState; /** Another button on the page is the main one now. */ plain?: boolean; step?: NowStep; title: string; note: string; rest: PlanItem[]; start: (item: PlanItem) => void }) {
  return (
    <div className="phh-hero phh-is-large phh-now" data-design-id="phh-plan-now" data-design-name="Today" data-design-tokens="--surface-card --primary --info-100">
      <h2>{title}</h2>
      <p>{note}</p>
      {step && (
        <div className="phh-now-step">
          <Art name={step.art} />
          <div><h3>{step.name}</h3><p>{step.note}</p></div>
          <button type="button" className={plain ? "phh-btn-plain" : "phh-btn-main"} onClick={step.start}>Start, {step.minutes} min</button>
        </div>
      )}
      {rest.length > 0 && (
        <ul aria-label="Also today">
          {rest.map(item => <li key={item.id}><span>Then</span><b>{item.name}</b><em>{forWhom(state, item)}</em><button type="button" className="phh-link" aria-label={`Start: ${item.name}`} onClick={() => start(item)}>Start, {item.minutes} min</button></li>)}
        </ul>
      )}
    </div>
  );
}

/** The answers the plan is made from. Each one opens its own question again. */
function MadeFor({ state, ask }: { state: PlanState; ask: (question: "role" | "time" | "hard") => void }) {
  const { role, pace, days, hard } = state.answers;
  return (
    <div className="phh-made">
      <span>Made for</span>
      <button type="button" aria-label={`Change role: ${roleText(role)}`} onClick={() => ask("role")}>{roleText(role)}<Icon as={Pencil} size={13} /></button>
      <button type="button" aria-label={`Change time: ${pace} min`} onClick={() => ask("time")}>{pace} min, {daysText(days)}<Icon as={Pencil} size={13} /></button>
      <button type="button" aria-label="Change what feels hardest" onClick={() => ask("hard")}>{hard ? `${hardest.find(({ id }) => id === hard)?.name} first` : "Skills first"}<Icon as={Pencil} size={13} /></button>
    </div>
  );
}

const roundText = (round: string) => (round === unknownRound ? "Interview, round not known yet" : round);

/** An interview in the list. "Change" opens its date, time and round under it. */
function InterviewRow({ state, job, index, save, cancel }: { state: PlanState; job: Job; index: number; save: (interview: Interview, index: number) => void; cancel: (index: number) => void }) {
  const [draft, setDraft] = useState<Interview>();
  const [problem, setProblem] = useState(false);
  return (
    <div className="phh-row phh-is-interview">
      <Art name="calendar" day={dayOfMonth(job.date)} />
      <div><b>{roundText(job.round)}</b><p>{job.company}</p></div>
      <span>{job.time ? clock(job.time) : "Time not added"}</span>
      <button type="button" className="phh-link" aria-expanded={Boolean(draft)} aria-label={`Change: ${job.round}, ${job.company}`} onClick={() => { setProblem(false); setDraft(draft ? undefined : { company: job.company, role: job.role, round: job.round, date: job.date, time: job.time }); }}>{draft ? "Close" : "Change"}</button>
      {draft && (
        <div className="phh-edit">
          <InterviewForm id={`plan-change-${index}`} jobs={[state.jobs[index]]} fixed role={job.role} start={draft} problem={problem} change={setDraft} />
          <footer>
            <button type="button" className="phh-btn-plain" onClick={() => { if (draft.date >= today) save(draft, index); else setProblem(true); }}>Save change</button>
            <button type="button" className="phh-link" onClick={() => cancel(index)}>It was cancelled</button>
          </footer>
        </div>
      )}
    </div>
  );
}

/** One line for each step. "Move" opens the days under it. */
function StepRow({ state, item, open, toggle, move, remove }: { state: PlanState; item: PlanItem; open: boolean; toggle: () => void; move: (item: PlanItem, day: string) => void; remove: (item: PlanItem) => void }) {
  return (
    <div className={`phh-row ${open ? "phh-is-open" : ""}`}>
      <Art name={item.art} />
      <div><b>{item.name}</b><p>{forWhom(state, item)}</p></div>
      <span>{item.minutes} min</span>
      <button type="button" className="phh-link" aria-expanded={open} aria-label={`Move: ${item.name}`} onClick={toggle}>{open ? "Close" : "Move"}</button>
      {open && (
        <div className="phh-row-days">
          <span>Move to</span>
          {moveDays(state, item).filter(day => day !== item.day).map(day => <button key={day} type="button" onClick={() => move(item, day)}>{shortDay(day)} {dayOfMonth(day)}</button>)}
          <button type="button" className="phh-link" onClick={() => remove(item)}>Remove</button>
        </div>
      )}
    </div>
  );
}

type ListProps = { state: PlanState; move: (item: PlanItem, day: string) => void; remove: (item: PlanItem) => void; ask: (question: "role" | "time" | "hard") => void; suggestion?: Interview; save: (interview: Interview, index?: number) => void; cancel: (index: number) => void };

/** Everything after today, day by day, up to the next interview. The rest opens with one press. */
export function PlanList({ state, move, remove, ask, suggestion, save, cancel }: ListProps) {
  const [all, setAll] = useState(false);
  const applications = state.jobs.filter(job => job.company && !job.date);
  const empty: Interview = suggestion ?? { company: applications[0]?.company ?? "", role: applications[0]?.role ?? state.answers.role, round: "Technical round", date: "", time: "" };
  const [adding, setAdding] = useState<Interview>();
  const [problem, setProblem] = useState(false);
  const [finished, setFinished] = useState(false);
  const [moving, setMoving] = useState("");
  const meetings = interviewsOf(state).filter(({ job }) => daysLeft(job.date) >= 0 && !job.finished);
  const steps = openItems(state).filter(item => item.day > today);
  const days = [...new Set([...steps.map(item => item.day), ...meetings.map(({ job }) => job.date)])].sort();
  const next = meetings.map(({ job }) => job).filter(job => job.date > today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const shown = all || !next ? days : days.filter(day => day <= next.date);
  const hidden = days.length - shown.length;
  const done = state.items.filter(item => item.done).sort((a, b) => b.day.localeCompare(a.day));
  return (
    <section className="phh-card phh-section phh-list" data-design-id="phh-plan-list" data-design-name="Coming up" data-design-tokens="--surface-card --border-strong --info">
      <header>
        <h3>Coming up</h3>
        <button type="button" className="phh-link phh-add" aria-expanded={Boolean(adding)} onClick={() => { setProblem(false); setAdding(adding ? undefined : empty); }}>{!adding && <Icon as={Plus} />}{adding ? "Close" : "Add interview"}</button>
      </header>
      {adding ? (
        <div className="phh-edit phh-is-new">
          <InterviewForm id="plan-add" jobs={applications} role={state.answers.role} start={adding} problem={problem} change={setAdding} />
          <footer><button type="button" className="phh-btn-plain" onClick={() => { if (adding.company.trim() && adding.date >= today) { save(adding); setAdding(undefined); } else setProblem(true); }}>Add to my plan</button></footer>
        </div>
      ) : <MadeFor state={state} ask={ask} />}
      {shown.length ? (
        <ol className="phh-days">
          {shown.map(day => (
            <li key={day}>
              <div className="phh-day"><b>{dayName(day).replace(/^\d.*/, () => formatDate(day, { weekday: "long" }))}</b><span>{formatDate(day, { day: "numeric", month: "short" })}</span></div>
              <div>
                {meetings.filter(({ job }) => job.date === day).map(({ job, index }) => <InterviewRow key={`${index}-${job.date}-${job.round}-${job.time}`} state={state} job={job} index={index} save={save} cancel={cancel} />)}
                {steps.filter(item => item.day === day).map(item => <StepRow key={item.id} state={state} item={item} open={moving === item.id} toggle={() => setMoving(moving === item.id ? "" : item.id)} move={(step, to) => { setMoving(""); move(step, to); }} remove={remove} />)}
                {steps.filter(item => item.day === day).length > 1 && minutesOn(steps, day) > state.answers.pace && <p className="phh-over">{minutesOn(steps, day)} min on this day, because the interview is near.</p>}
              </div>
            </li>
          ))}
        </ol>
      ) : <div className="phh-empty"><Art name="calendar" /><p><b>Nothing more is planned</b>Your next results will add new steps.</p></div>}
      {hidden === 0 && shown.length > 0 && <p className="phh-list-end">New steps are added here from your results.</p>}
      {hidden > 0 && <button type="button" className="phh-list-more" onClick={() => setAll(true)}>Show the days after this interview<Icon as={ChevronDown} /></button>}
      {done.length > 0 && (
        <div className="phh-finished">
          <button type="button" aria-expanded={finished} onClick={() => setFinished(!finished)}><i><Icon as={Check} size={13} /></i>{done.length} {done.length === 1 ? "step" : "steps"} finished<Icon as={ChevronDown} /></button>
          {finished && <ul>{done.map(item => <li key={item.id}><b>{item.name}</b><span>{item.result}</span><em>{whenText(item.day)}</em></li>)}</ul>}
        </div>
      )}
    </section>
  );
}
