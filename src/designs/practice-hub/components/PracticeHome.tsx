import { Check, ChevronLeft, History, MessagesSquare, RotateCcw } from "lucide-react";
import { lower } from "../data/dates";
import { profiles, profileSkillCount, currentJob, fitFor, isJob } from "../data/jobs";
import { firstPlan, planFor, stepScreen } from "../data/plan";
import { Art } from "./Art";
import { Applications, ContinueSection, RecentPractice } from "./HomeSections";
import { useHome } from "./home-context";
import { Icon, PlanCards, Section } from "./parts";
import { TopicWheel } from "./TopicWheel";

const heroProps = { "data-design-id": "phh-hero", "data-design-name": "Top card", "data-design-tokens": "--surface-card --primary --info-100" };

function BackToProfiles() {
  const { selectJob } = useHome();
  return <button type="button" className="phh-link" onClick={() => selectJob(0)}><Icon as={ChevronLeft} size={14} /> Back to all profiles</button>;
}

/** A user with no practice yet. */
export function NewUserHome() {
  const { state, update, preview } = useHome();
  const job = currentJob(state);
  const chosen = isJob(state);
  const [first] = fitFor(job.role).skills;
  return (
    <div className="phh-home">
      <div className="phh-hero phh-is-large phh-hero-split" {...heroProps}>
        <div className="phh-hero-copy">
          <span className="phh-chip">{chosen ? `For ${job.company}` : "Made from all your profiles"}</span>
          <h2>{chosen ? `Your ${job.role} practice is ready` : "Your interview practice is ready"}</h2>
          <p>{chosen ? "We matched this job with your skills." : `We put together both your profiles and all ${profileSkillCount} skills.`} Start with {first}. It takes 5 minutes.</p>
          <div className="phh-actions"><button type="button" className="phh-btn-main" onClick={() => preview("The check")}>Start with {first}</button></div>
          <div className="phh-hero-foot">{chosen ? <BackToProfiles /> : <><span>Includes</span>{profiles.map(name => <span key={name} className="phh-included">{name}</span>)}</>}</div>
        </div>
        <div className="phh-panel">
          <header><Art name="resume" /><div><h3>From your resume</h3><p>An interviewer may ask about this line</p></div></header>
          <blockquote className="phh-resume-line">Improved application performance by 35%.</blockquote>
          <div className="phh-resume-question"><Icon as={MessagesSquare} size={18} /><p>“How did you measure the 35%?”</p></div>
          <footer><span>3 lines to check</span><button type="button" className="phh-btn-plain" onClick={() => preview("The resume check")}>Check my resume</button></footer>
        </div>
      </div>
      <Applications />
      <Section id="plan" title="Your first practice plan" note={chosen ? `For ${job.role} at ${job.company}` : "For all your profiles"}
        aside={(
          <div className="phh-pace">
            <span>Time a day</span>
            <div className="phh-segment" role="group" aria-label="Time a day">
              {([5, 10, 15] as const).map(minutes => <button key={minutes} type="button" aria-pressed={state.minutesPerDay === minutes} onClick={() => update(draft => { draft.minutesPerDay = minutes; })}>{minutes} min</button>)}
            </div>
          </div>
        )}>
        <PlanCards steps={firstPlan(state)} />
        <p className="phh-plan-note"><Icon as={RotateCcw} /> After each step, the next ones change to fit your result.</p>
      </Section>
      <TopicWheel />
    </div>
  );
}

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const todayPlace = 3;
const weekGoal = 40;

function ThisWeek() {
  const { state, preview } = useHome();
  const last = state.past[0];
  return (
    <div className="phh-panel">
      <header><div><h3>This week</h3><p>{state.week.filter(Boolean).length} days practised</p></div><em className="phh-tag phh-is-blue">{weekGoal - state.minutes} min to go</em></header>
      <ol className="phh-week">
        {days.map((day, i) => <li key={day} className={`${state.week[i] ? "phh-is-done" : ""} ${i === todayPlace ? "phh-is-today" : ""}`}><i>{state.week[i] && <Icon as={Check} />}</i>{day}</li>)}
      </ol>
      <div className="phh-goal"><p><b>{state.minutes} min</b> of {weekGoal}</p><em className="phh-bar"><i style={{ width: `${(state.minutes / weekGoal) * 100}%` }} /></em></div>
      <ul className="phh-facts">
        <li><i><Icon as={History} /></i><span>Last practice<b>{last.name}: {lower(last.result)}</b></span><button type="button" className="phh-link" aria-label={`See ${last.name}`} onClick={() => preview("The result screen")}>See</button></li>
      </ul>
    </div>
  );
}

/** A user who practises, but has no interview date. */
export function NoInterviewHome() {
  const { state, update, preview, openCase } = useHome();
  const job = currentJob(state);
  const chosen = isJob(state);
  const waiting = state.waiting && chosen;
  const steps = planFor(state);
  const choices = [{ step: steps[0], art: "idea", name: steps[0].name }, { step: steps[1], art: "mic", name: steps[1].name }, { step: steps[3], art: "chat", name: "Short mock interview" }] as const;
  const { step } = choices[state.choice];
  return (
    <div className="phh-home">
      <div className="phh-hero phh-is-large phh-hero-split" {...heroProps}>
        <div className="phh-hero-copy">
          <span className="phh-chip">{waiting ? "Waiting for an answer" : chosen ? `For ${job.company}` : "Made from all your profiles"}</span>
          <h2>{waiting ? "Keep practising while you wait" : "What do you want to practise today?"}</h2>
          <div className="phh-choices">
            {choices.map(({ step: { id }, art, name }, i) => <button key={id} type="button" aria-pressed={i === state.choice} onClick={() => update(draft => { draft.choice = i; })}><Art name={art} /><b>{name}</b></button>)}
          </div>
          <div className="phh-actions">
            <button type="button" className="phh-btn-main" onClick={() => preview(stepScreen[step.kind])}>Start, {step.minutes} min</button>
            <span className="phh-hint">{step.why}</span>
          </div>
          {chosen && <div className="phh-hero-foot">{waiting ? <button type="button" className="phh-link" onClick={() => openCase("soon", { nextRound: true, message: "Sample date added for the next round" })}>They invited me again</button> : <BackToProfiles />}</div>}
        </div>
        <ThisWeek />
      </div>
      <ContinueSection />
      <Applications />
      <Section id="plan" title="This week’s plan" note={chosen ? `For ${job.role} at ${job.company}` : "For all your profiles"}><PlanCards steps={steps} /></Section>
      <TopicWheel />
      <RecentPractice />
    </div>
  );
}
