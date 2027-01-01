import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { TextField } from "../../../design-system/forms/FormControls";
import { daysText, hardest, paces, weekDays } from "../data/answers";
import type { Answers, Interview } from "../data/answers";
import { today } from "../data/dates";
import { allProfiles, profiles } from "../data/jobs";
import type { Job } from "../data/jobs";
import { Art } from "./Art";
import type { ArtName } from "./Art";
import { InterviewForm } from "./InterviewForm";
import { Icon } from "./parts";

type Question = "role" | "interview" | "time" | "hard";
const questions: Question[] = ["role", "interview", "time", "hard"];
const titles: Record<Question, [title: string, note: string, art: ArtName]> = {
  role: ["What role are you preparing for?", "We found these in your profile.", "resume"],
  interview: ["Do you have an interview planned?", "If you do, your plan gets you ready before that day.", "calendar"],
  time: ["How much time can you practise?", "Pick what you can keep up. A small amount on most days works well.", "clock"],
  hard: ["What feels hardest right now?", "We put this first when it fits your interview.", "idea"],
};

function Choice({ on, press, name, note, art }: { on: boolean; press: () => void; name: string; note: string; art?: ArtName }) {
  return (
    <button type="button" className="phh-pick" aria-pressed={on} onClick={press}>
      {art && <Art name={art} />}
      <span><b>{name}</b><small>{note}</small></span>
      <i>{on && <Icon as={Check} size={13} />}</i>
    </button>
  );
}

const presets: [name: string, days: boolean[]][] = [
  ["Every day", Array(7).fill(true)],
  ["Weekdays", [true, true, true, true, true, false, false]],
  ["Weekends", [false, false, false, false, false, true, true]],
];

/** Minutes and days in one picture of the week. The line under it says what the plan would be. */
function TimeQuestion({ draft: { pace, days }, set, outcome }: { draft: Answers; set: (values: Partial<Answers>) => void; outcome: string }) {
  const count = days.filter(Boolean).length;
  return (
    <div className="phh-when">
      <h3>Minutes a day</h3>
      <div className="phh-paces" role="group" aria-label="Minutes a day">
        {paces.map(([minutes, note]) => <button key={minutes} type="button" aria-pressed={pace === minutes} onClick={() => set({ pace: minutes })}><strong>{minutes}<em>min</em></strong><small>{note}</small></button>)}
      </div>
      <div className="phh-when-head">
        <h3>Your week</h3>
        <div className="phh-segment" role="group" aria-label="Quick choice of days">{presets.map(([name, choice]) => <button key={name} type="button" aria-pressed={choice.every((on, i) => on === days[i])} onClick={() => set({ days: choice })}>{name}</button>)}</div>
      </div>
      <div className="phh-when-days" role="group" aria-label="Days you practise">
        {weekDays.map((name, i) => (
          <button key={name} type="button" aria-pressed={days[i]} aria-label={`${name}, ${days[i] ? `${pace} min` : "day off"}`} disabled={days[i] && count === 1} onClick={() => set({ days: days.map((on, day) => (day === i ? !on : on)) })}>
            <b>{name}</b>
            <i aria-hidden="true"><u style={{ height: days[i] ? `${20 + (pace / 30) * 80}%` : 0 }} /></i>
            <span>{days[i] ? `${pace} min` : "Off"}</span>
          </button>
        ))}
      </div>
      <p className="phh-when-sum" role="status"><b>{pace} min, {daysText(days)}.</b> {outcome}</p>
    </div>
  );
}

export type SetupProps = {
  answers: Answers;
  jobs: Job[];
  /** One question on its own, when the user changes one answer later. */
  only?: Question;
  /** What the plan would be with these answers. */
  outcome: (answers: Answers, interview?: Interview) => string;
  finish: (answers: Answers, interview?: Interview) => void;
  leave: () => void;
};

/** The first questions of the Practice plan, one at a time. The profile fills in what it can. */
export function PlanSetup({ answers, jobs, only, outcome, finish, leave }: SetupProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(answers);
  const [typing, setTyping] = useState(answers.role !== allProfiles && !profiles.includes(answers.role));
  const [planned, setPlanned] = useState(false);
  const [interview, setInterview] = useState<Interview>({ company: jobs[0].company, role: jobs[0].role, round: "Technical round", date: "", time: "" });
  const [problem, setProblem] = useState(false);
  const top = useRef<HTMLElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) top.current?.scrollIntoView({ block: "start" }); }, [step]);
  const question = only ?? questions[step];
  const set = (values: Partial<Answers>) => setDraft({ ...draft, ...values });
  const last = only || step === questions.length - 1;
  const known = planned && interview.company.trim() && interview.date >= today ? { ...interview, company: interview.company.trim(), role: jobs.find(({ company }) => company === interview.company)?.role ?? draft.role } : undefined;
  const missing = question === "role" ? !draft.role.trim() : question === "interview" ? planned && (!interview.company.trim() || !(interview.date >= today)) : false;
  const go = () => {
    setProblem(missing);
    if (missing) return;
    if (last) finish({ ...draft, role: draft.role.trim() }, known);
    else { moved.current = true; setStep(step + 1); }
  };
  const role = (name: string, label: string, note: string, art: ArtName) => <Choice on={!typing && draft.role === name} press={() => { setTyping(false); set({ role: name }); }} name={label} note={note} art={art} />;
  return (
    <section ref={top} className="phh-card phh-setup" data-design-id="phh-plan-setup" data-design-name="First questions" data-design-tokens="--surface-card --primary --info-300">
      <header>
        {!only && (
          <div className="phh-setup-top">
            <span>Question {step + 1} of {questions.length}</span>
            <div aria-hidden="true">{questions.map((name, i) => <i key={name} className={i <= step ? "phh-is-on" : undefined} />)}</div>
            <button type="button" className="phh-link" onClick={leave}>Skip, use my profile</button>
          </div>
        )}
        <div className="phh-setup-title"><div><h2>{titles[question][0]}</h2><p>{titles[question][1]}</p></div><Art name={titles[question][2]} /></div>
      </header>
      <div className="phh-setup-body">
        {question === "role" && (
          <>
            <div className="phh-picks">
              {role(profiles[0], profiles[0], "From your profile", "role")}
              {role(profiles[1], profiles[1], "From your profile", "idea")}
              {role(allProfiles, "Both roles", "One plan for both", "resume")}
              <Choice on={typing} press={() => { setTyping(true); if (!typing) set({ role: "" }); }} name="Another role" note="Type the role" art="note" />
            </div>
            {typing && <div className="phh-form"><TextField id="plan-role" label="Role" placeholder="For example, Data Analyst" value={draft.role} error={problem && !draft.role.trim() ? "Type the role you want." : undefined} onChange={event => set({ role: event.target.value })} /></div>}
          </>
        )}

        {question === "interview" && (
          <>
            <div className="phh-picks">
              <Choice on={!planned} press={() => { setPlanned(false); setProblem(false); }} name="Not yet" note="You can add one at any time" art="clock" />
              <Choice on={planned} press={() => setPlanned(true)} name="Yes, I have one" note="Add the day and the round" art="calendar" />
            </div>
            {planned && <InterviewForm id="plan-first" jobs={jobs} role={draft.role} start={interview} problem={problem} change={setInterview} />}
          </>
        )}

        {question === "time" && <TimeQuestion draft={draft} set={set} outcome={outcome(draft, known)} />}

        {question === "hard" && <div className="phh-picks phh-is-three">{hardest.map(({ id, name, note, art }) => <Choice key={name} on={draft.hard === id} press={() => set({ hard: id })} name={name} note={note} art={art} />)}</div>}

      </div>
      <footer>
        {only ? <button type="button" className="phh-btn-plain" onClick={leave}>Cancel</button> : step > 0 && <button type="button" className="phh-btn-plain" onClick={() => { setProblem(false); setStep(step - 1); }}>Back</button>}
        <button type="button" className="phh-btn-main" onClick={go}>{only ? "Save and update my plan" : last ? "Make my plan" : "Next"}</button>
      </footer>
    </section>
  );
}
