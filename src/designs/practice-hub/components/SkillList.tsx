import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { dayName, lower } from "../data/dates";
import { currentJob, isJob, jobState } from "../data/jobs";
import { answersFor, madeFor, nextText, partsDone, skillToWorkOn, skillsFor } from "../data/skills";
import type { Answer, Example, SpeakResult } from "../data/skills";
import { skillLibrary } from "../data/topic-library";
import { explain, levelOf, levels, openSet, progress, resultOf, todoFor, topicStep } from "../data/topic-sets";
import { Art } from "./Art";
import { useHome } from "./home-context";
import { Icon, Section } from "./parts";
import { MiniWheel } from "./TopicWheel";

type Level = 0 | 1 | 2 | 3;
const order: Level[] = [3, 2, 1, 0];

const SkillWheel = ({ name, size }: { name: string; size: number }) => {
  const { state } = useHome();
  return <MiniWheel size={size} results={openSet(state, name).map(topic => resultOf(state, name, topic) ?? "unchecked")}><text x="25" y="30" textAnchor="middle" fontSize="14" fontWeight="650">{skillLibrary[name].short}</text></MiniWheel>;
};

/** The top card: one skill to work on now, and how all the skills are doing. */
function WorkOn({ open }: { open: (skill: string) => void }) {
  const { state } = useHome();
  const names = skillsFor(state);
  const skill = skillToWorkOn(state);
  const level = levelOf(state, skill);
  const todo = todoFor(state, skill);
  const job = currentJob(state);
  const isToday = isJob(state) && job.date !== "" && jobState(job) === "today";
  const count = (at: Level) => names.filter(name => levelOf(state, name) === at).length;
  const why = !level ? "10 short questions. Then you know where to start."
    : "topic" in todo ? `${explain(state, skill, todo.topic)}.`
    : todo.kind === "mock" ? "Your topics are strong. One good answer makes this skill Ready." : "You finished the open topics.";
  return (
    <div className="phh-hero phh-is-large phh-hero-split" data-design-id="phs-work-on" data-design-name="Work on this now" data-design-tokens="--surface-card --primary --info-100">
      <div className="phh-hero-copy">
        <span className="phh-chip">{isToday ? "Your interview is today" : level ? `Next for ${skill}` : "Start here"}</span>
        <h2>{isToday ? "Nothing new to learn today" : !level ? `Find your ${skill} level` : "topic" in todo ? `${topicStep(skill, todo)} in ${skill}` : nextText(state, skill)}</h2>
        <p>{isToday ? "Look at what you already know. New topics can wait until tomorrow." : why}</p>
        <div className="phh-actions"><button type="button" className="phh-btn-main" onClick={() => open(skill)}>{isToday ? `Look at ${skill}` : `Open ${skill}`}</button></div>
      </div>
      <div className="phh-panel phs-levels">
        <header><div><h3>{names.length} skills</h3><p>For {madeFor(state)}</p></div></header>
        <div className="phs-stack" aria-hidden="true">{order.map(at => count(at) > 0 && <i key={at} data-level={at} style={{ flexGrow: count(at) }} />)}</div>
        <ul>{order.map(at => <li key={at}><i data-level={at} />{levels[at]}<b>{count(at)}</b></li>)}</ul>
      </div>
    </div>
  );
}

const filters = ["All", "In progress", "Not checked", "Ready"] as const;

function Skills({ open }: { open: (skill: string) => void }) {
  const { state, selectJob } = useHome();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const names = skillsFor(state);
  const fits = (name: string, at: string) => {
    const level = levelOf(state, name);
    return at === "All" || (at === "Ready" ? level === 3 : at === "Not checked" ? level === 0 : level === 1 || level === 2);
  };
  const shown = names.filter(name => fits(name, filter));
  return (
    <Section id="skill-list" title="Your skills" note="Press a skill to see its topics"
      aside={(
        <label className="phs-for">
          <span>For</span>
          <select value={state.current} onChange={event => selectJob(Number(event.target.value))}>
            {state.jobs.map((job, i) => <option key={job.company || job.role} value={i}>{job.company || job.role}</option>)}
          </select>
        </label>
      )}>
      <div className="phh-segment phs-filter" role="group" aria-label="Show">
        {filters.map(name => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name} <em>{names.filter(skill => fits(skill, name)).length}</em></button>)}
      </div>
      {shown.length ? (
        <ul className="phs-skills">
          {shown.map(name => {
            const level = levelOf(state, name);
            const { strong, needed } = progress(state, name);
            return (
              <li key={name}>
                <button type="button" onClick={() => open(name)}>
                  <SkillWheel name={name} size={62} />
                  <span><b>{name}</b><small>{level ? `${strong} of ${needed} strong` : `${needed} topics`}</small></span>
                  <em data-level={level}>{level === 3 && <Icon as={Check} size={12} />}{levels[level]}</em>
                  <span className="phs-next">{nextText(state, name)}<Icon as={ChevronRight} size={15} /></span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : <div className="phh-empty"><Art name="idea" /><p><b>{filter === "Ready" ? "No skill is ready yet" : "Nothing here now"}</b>{filter === "Ready" ? "A skill is ready when 80% of its topics are strong and you gave one good interview answer." : "Choose another group to see your skills."}</p></div>}
    </Section>
  );
}

const tone: Record<SpeakResult, string> = { Clear: "phh-is-green", "Nearly there": "phh-is-blue", "Needs work": "phh-is-amber" };

type AnswerProps = { examples: Example[]; results: Record<string, SpeakResult>; practise: (answer: Answer) => void; /** Opens the last recording. */ review: (answer: Answer) => void; write: (example: number) => void };

/** One question at a time, out loud. A question that needs an example asks for the example first. */
function PractiseAnswers({ examples, results, practise, review, write }: AnswerProps) {
  const { state } = useHome();
  const { note, answers } = answersFor(state);
  return (
    <Section id="answers" title="Practise your answers" note={note}>
      <ul className="phs-speak">
        {answers.map(answer => {
          const { id, art, question, why, minutes, example } = answer;
          const result = results[id];
          const missing = example !== undefined && partsDone(examples[example]) < 3;
          return (
            <li key={id}>
              <Art name={art} />
              <div><b>{question}</b><p>{why}</p></div>
              {result ? <><button type="button" className="phh-link" aria-label={`See the recording: ${question}`} onClick={() => review(answer)}>See recording</button><em className={`phh-tag ${tone[result]}`}>{result}</em></> : <em className="phs-none">{missing ? "Needs an example" : example !== undefined ? "Example ready" : "Not tried yet"}</em>}
              {missing ? <button type="button" className="phh-btn-plain" aria-label={`Write the example for: ${question}`} onClick={() => write(example)}>Write example</button>
                : <button type="button" className="phh-btn-plain" aria-label={`${result ? "Try again" : "Start"}: ${question}`} onClick={() => practise(answer)}>{result ? "Try again" : "Start"}, {minutes} min</button>}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function SkillList({ open, ...answers }: { open: (skill: string) => void } & AnswerProps) {
  return <><WorkOn open={open} /><Skills open={open} /><PractiseAnswers {...answers} /></>;
}

/** Every topic of one skill, in three groups. The ones to work on come first. */
export function TopicList({ skill }: { skill: string }) {
  const { state, update, preview } = useHome();
  const [all, setAll] = useState(false);
  const { topics } = skillLibrary[skill];
  const groups = [["weak", "Needs practice"], [undefined, "Not checked"], ["strong", "Strong"]] as const;
  return (
    <Section id="topic-list" title={`All ${topics.length} topics`} note="You learn them in small sets, and can look at any of them here">
      <div className="phs-topics">
        {groups.map(([result, title]) => {
          const list = topics.flatMap((_, i) => (resultOf(state, skill, i) === result ? [i] : []));
          const shown = all ? list : list.slice(0, 5);
          return (
            <section key={title} data-result={result ?? "unchecked"}>
              <h4><i />{title}<b>{list.length}</b></h4>
              {list.length ? <ul>{shown.map(i => <li key={i}><button type="button" onClick={() => (openSet(state, skill).includes(i) ? update(draft => { draft.wheel.picked = i; }) : preview(`${topics[i].name} in ${skill}`))}><b>{topics[i].name}</b><small>{lower(["", "Basic", "Middle", "Advanced"][topics[i].level])}</small></button></li>)}</ul> : <p>{result === "strong" ? "Your first check fills this list." : "Nothing here now."}</p>}
              {list.length > shown.length && <span>and {list.length - shown.length} more</span>}
            </section>
          );
        })}
      </div>
      {topics.length > 5 && <button type="button" className="phh-link phs-more" onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show all topics"}</button>}
    </Section>
  );
}

/** Title of one skill page. */
export function SkillTitle({ skill }: { skill: string }) {
  const { state } = useHome();
  const level = levelOf(state, skill);
  const { strong, needed } = progress(state, skill);
  const job = currentJob(state);
  return (
    <div className="phs-title">
      <SkillWheel name={skill} size={66} />
      <div><h2>{skill}</h2><p>{level ? `${strong} of ${needed} topics strong for ${madeFor(state)}` : `${needed} topics for ${madeFor(state)}`}{isJob(state) && job.date && jobState(job) === "soon" ? `. Interview ${lower(dayName(job.date).replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun|\d)/, "on $1"))}` : ""}</p></div>
      <em data-level={level}>{levels[level]}</em>
    </div>
  );
}
