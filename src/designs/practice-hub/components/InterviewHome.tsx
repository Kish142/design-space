import { useRef } from "react";
import type { ReactNode } from "react";
import { ChevronRight, Clock, Lightbulb, Plus, UserRound } from "lucide-react";
import { clock, dayOfMonth, daysLeft, formatDate, inDays, lower } from "../data/dates";
import type { AfterStep } from "../data/home-state";
import { currentJob, interviewers, jobState } from "../data/jobs";
import type { Job } from "../data/jobs";
import { planFor, stepScreen, thingToFix } from "../data/plan";
import { refit } from "../data/topic-sets";
import { Art } from "./Art";
import type { ArtName } from "./Art";
import { BeforeYouGoIn, LastLook } from "./TodaySections";
import { ContinueSection, InterviewPlan, RecentPractice, RoundReadiness } from "./HomeSections";
import { useHome } from "./home-context";
import { Icon, PlanCards, Section } from "./parts";
import { TopicWheel } from "./TopicWheel";

const whenIs = (job: Job) => (jobState(job) === "after" ? (daysLeft(job.date) === 0 ? "Finished today" : "Yesterday") : inDays(job.date));

/** The chosen interview on the left with the other ones below it, and one next step on the right. */
function CaseCard({ actions, children }: { actions: ReactNode; children: ReactNode }) {
  const { state, selectJob, preview } = useHome();
  const heading = useRef<HTMLHeadingElement>(null);
  const job = currentJob(state);
  const others = state.jobs.map((other, i) => ({ other, i })).filter(({ i }) => i !== state.current);
  const hidden = others.length - 2;
  return (
    <div className={`phh-hero phh-is-large phh-case phh-case-card ${jobState(job) === "today" ? "phh-is-today-case" : ""}`} data-design-id="phh-hero" data-design-name="Interview card" data-design-tokens="--surface-card --primary --info-100">
      <div className="phh-case-left">
        <div className="phh-ticket">
          <div>
            <span className="phh-chip">{whenIs(job)}</span>
            <h2 ref={heading} tabIndex={-1}>{job.round}</h2>
            <p>{job.role}</p>
            <p>{job.company}</p>
            <ul>
              <li><Icon as={UserRound} />With the {lower(interviewers[job.round])}</li>
              <li><Icon as={Clock} />{job.time ? clock(job.time) : "Time not added"}</li>
            </ul>
            <div className="phh-actions">{actions}</div>
          </div>
          <div className="phh-ticket-date">
            <div className="phh-calendar"><small>{formatDate(job.date, { month: "long" })}</small><b>{dayOfMonth(job.date)}</b><span>{formatDate(job.date, { weekday: "long" })}</span></div>
          </div>
        </div>
        <ul className="phh-others" aria-label="Your other interviews">
          {others.slice(0, 2).map(({ other, i }) => (
            <li key={other.company}>
              <button type="button" onClick={() => { selectJob(i); heading.current?.focus({ preventScroll: true }); }}>
                <span className="phh-date"><small>{formatDate(other.date, { month: "short" })}</small><b>{dayOfMonth(other.date)}</b></span>
                <span><b>{other.round}</b>{jobState(other) !== "soon" && <><em>{whenIs(other)}</em>, </>}{other.company}</span>
              </button>
            </li>
          ))}
          <li className="phh-others-add">
            {hidden > 0
              ? <button type="button" onClick={() => preview("The list of interviews")}>+{hidden} more</button>
              : <button type="button" aria-label="Add another interview" onClick={() => preview("Adding another interview")}><Icon as={Plus} />Add</button>}
          </li>
        </ul>
      </div>
      <div className="phh-panel phh-step-panel">{children}</div>
    </div>
  );
}

const NextStep = ({ art, label, name, why }: { art: ArtName; label: string; name: string; why: string }) => (
  <div className="phh-step phh-is-wide"><Art name={art} /><div><small>{label}</small><h3>{name}</h3><p>{why}</p></div></div>
);

/** Counts finished steps. It is not a score. */
const Progress = ({ label, done, of }: { label: string; done: number; of: number }) => (
  <div className="phh-progress"><span>{Array.from({ length: of }, (_, i) => <i key={i} className={i < done ? "phh-is-done" : undefined} />)}</span>{label}: {done} of {of} done</div>
);

function ToFix() {
  const { state, preview } = useHome();
  const fix = thingToFix(state);
  if (!fix) return null;
  return <p className="phh-fix"><Icon as={Lightbulb} /><span><b>To fix:</b> {fix}</span><button type="button" className="phh-link" onClick={() => preview("The result screen")}>See why</button></p>;
}

function BeforeInterview() {
  const { state, preview } = useHome();
  const steps = planFor(state);
  const next = steps.find(step => !step.done) ?? steps[3];
  return (
    <>
      <NextStep art={next.art} label={`Next step, ${lower(next.when)}`} name={next.name} why={next.why} />
      <Progress label="Your plan" done={steps.filter(step => step.done).length} of={4} />
      <ToFix />
      <footer><button type="button" className="phh-btn-main" onClick={() => preview(stepScreen[next.kind], next.name)}>Start, {next.minutes} min</button></footer>
    </>
  );
}

function OnTheDay() {
  const { state, preview } = useHome();
  return (
    <>
      <NextStep art="mic" label="Do this now" name="Warm up your voice" why="Say one answer out loud, so your first words feel easy." />
      <Progress label="Your plan" done={planFor(state).filter(step => step.done).length} of={4} />
      <ToFix />
      <footer><button type="button" className="phh-btn-main" onClick={() => preview("The speaking practice")}>Start, 2 min</button></footer>
    </>
  );
}

/** React topics that came up in the sample interview: Custom hooks and Server parts. */
const askedTopics = { React: [12, 17] };

function AfterInterview() {
  const { state, update, notify, openCase } = useHome();
  const progress = <Progress label="After your interview" done={state.after.length} of={3} />;
  const finish = (step: AfterStep) => {
    update(draft => {
      draft.after.push(step);
      if (step !== "notes") return;
      Object.assign(draft.wheel, { asked: askedTopics, skill: "React" });
      refit(draft);
    });
    notify(step === "notes" ? "Sample notes added. Your plan now starts with them." : "This screen comes later.");
  };
  if (!state.after.includes("notes")) return (
    <>
      <NextStep art="note" label="How did it go?" name="Write down what they asked" why="It decides what you practise next." />
      {progress}
      <footer><button type="button" className="phh-btn-main" onClick={() => finish("notes")}>Start, 3 min</button></footer>
    </>
  );
  if (!state.after.includes("thanks")) return (
    <>
      <NextStep art="chat" label="Next step" name="Send a thank-you note" why="A short draft is ready. Change anything you want." />
      {progress}
      <footer><button type="button" className="phh-btn-main" onClick={() => finish("thanks")}>Open the draft</button><button type="button" className="phh-link" onClick={() => finish("thanks")}>Skip</button></footer>
    </>
  );
  const answers: { art: ArtName; name: string; open: () => void }[] = [
    { art: "calendar", name: "They invited me again", open: () => openCase("soon", { nextRound: true, message: "Sample date added for the next round." }) },
    { art: "clock", name: "I’m waiting for an answer", open: () => openCase("none", { waiting: true, message: "We’ll keep your practice ready." }) },
    { art: "role", name: "I wasn’t selected", open: () => openCase("none", { message: "Your skills and examples are kept for the next job." }) },
  ];
  return (
    <>
      <div className="phh-outcome">
        <small>Last step</small><h3>What happens next?</h3><p>Your practice will follow your answer.</p>
        <ul>{answers.map(({ art, name, open }) => <li key={name}><button type="button" onClick={open}><Art name={art} /><b>{name}</b><Icon as={ChevronRight} /></button></li>)}</ul>
      </div>
      {progress}
    </>
  );
}

function NextPlan() {
  const { state } = useHome();
  if (state.after.includes("notes")) return <Section id="plan" title="Your next plan" note="It starts with what they asked you"><PlanCards steps={planFor(state)} /></Section>;
  return <Section id="plan" title="Your next plan"><div className="phh-empty"><Art name="note" /><p><b>It starts with your notes</b>Tell us what they asked, and we’ll plan the topics that were hard.</p></div></Section>;
}

/** One card for every interview: before it, on the day and after it. The page below follows the chosen interview. */
export function InterviewHome() {
  const { state, preview, openCase } = useHome();
  const job = currentJob(state);
  const when = jobState(job);
  const actions = {
    soon: <button type="button" className="phh-link" onClick={() => preview("Changing the date")}>Change</button>,
    today: <button type="button" className="phh-btn-plain" onClick={() => openCase("after", { finishedToday: true })}>I’ve finished my interview</button>,
    after: <button type="button" className="phh-link" onClick={() => openCase(job.date && daysLeft(job.date) === 0 ? "today" : "soon")}>It hasn’t happened yet</button>,
  }[when];
  return (
    <div className="phh-home">
      <CaseCard actions={actions}>{when === "soon" ? <BeforeInterview /> : when === "today" ? <OnTheDay /> : <AfterInterview />}</CaseCard>
      {when === "today" && <><LastLook /><BeforeYouGoIn /></>}
      {when === "soon" && <><ContinueSection /><RoundReadiness /><InterviewPlan /></>}
      {when === "after" && <><NextPlan /><ContinueSection /></>}
      {when !== "today" && <><TopicWheel /><RecentPractice /></>}
    </div>
  );
}
