import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { BriefcaseBusiness, Check, Clock, Layers, MessagesSquare, RotateCcw, Route, UserRound } from "lucide-react";
import { checkForStep } from "../data/checks";
import { lower } from "../data/dates";
import { currentJob, isJob, profileSkillCount } from "../data/jobs";
import { skillLibrary } from "../data/topic-library";
import { act, countReasons, explain, hasMore, levelOf, levels, nextSkill, nextTopics, openSet, practiseTopic, progress, resultOf, setReason, shownReason, strongTopics, todoFor, topicName, topicStep, wheelSkills } from "../data/topic-sets";
import type { Reason, TopicResult } from "../data/topic-sets";
import { useHome } from "./home-context";
import { Icon, Section } from "./parts";

type Shown = TopicResult | "unchecked";
const colour: Record<Shown, string> = { strong: "#1C8A5A", weak: "#EBA63E", unchecked: "#D9E3DF" };
const label: Record<Shown, string> = { strong: "Strong", weak: "Needs practice", unchecked: "Not checked" };
const levelColour = ["#5B6E65", "#9A5A08", "#2C78A8", "#0B6B4F"];

const reasons: Record<Reason, { icon: LucideIcon; text: string }> = {
  asked: { icon: MessagesSquare, text: "from your interview" },
  job: { icon: BriefcaseBusiness, text: "asked by this job" },
  weak: { icon: RotateCcw, text: "to fix" },
  mock: { icon: MessagesSquare, text: "from a mock interview" },
  basic: { icon: Layers, text: "basics" },
  project: { icon: UserRound, text: "from your projects" },
  next: { icon: Route, text: "next level" },
};
const ReasonText = ({ reason, count }: { reason: Reason; count: number }) => <><Icon as={reasons[reason].icon} size={15} /><b>{count}</b>{reason === "basic" && count === 1 ? "basic" : reasons[reason].text}</>;

/* ---------- Drawing ---------- */
const round = (value: number) => Number(value.toFixed(1));
const place = (radius: number, angle: number, centre: number): [x: number, y: number] => [round(centre + radius * Math.cos(angle)), round(centre + radius * Math.sin(angle))];
const turn = (part: number) => -Math.PI / 2 + part * 2 * Math.PI;
/** One piece of a ring that is cut into equal parts. */
function slice(i: number, count: number, radius: number, gap: number, centre: number) {
  return `M${place(radius, turn(i / count) + gap, centre).join(" ")}A${radius} ${radius} 0 0 1 ${place(radius, turn((i + 1) / count) - gap, centre).join(" ")}`;
}
const tick = { stroke: "#fff", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function MiniWheel({ results, size, children }: { results: Shown[]; size: number; children?: ReactNode }) {
  return (
    <svg className="phh-mini" width={size} height={size} viewBox="0 0 50 50" aria-hidden="true">
      {results.map((result, i) => <path key={i} d={slice(i, results.length, 21, results.length > 1 ? 0.09 : 0.01, 25)} stroke={colour[result]} strokeWidth="6" fill="none" />)}
      {children}
    </svg>
  );
}

function Wheel({ skill, set, old }: { skill: string; set: number[]; old: boolean }) {
  const { state, update } = useHome();
  const { wheel } = state;
  const shown = (topic: number): Shown => resultOf(state, skill, topic) ?? "unchecked";
  const strong = set.filter(topic => shown(topic) === "strong").length;
  const finished = strong === set.length;
  const level = levelOf(state, skill);
  const name = `Set ${wheel.shownSet[skill] + 1}`;
  const todo = todoFor(state, skill);
  const active = old ? null : wheel.picked ?? ("topic" in todo ? todo.topic : null);
  const pick = (topic: number) => update(({ wheel: draft }) => { draft.picked = draft.picked === topic ? null : topic; draft.reasonFilter = null; });
  const onKey = (event: KeyboardEvent, topic: number) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); pick(topic); } };
  return (
    <svg key={`${skill} ${name} ${wheel.drawn}`} className="phh-wheel phh-is-in" viewBox="-76 8 552 384" role="group" aria-label={`${skill}, ${lower(name)}, ${strong} of ${set.length} topics strong`}>
      <circle cx="200" cy="200" r="98" fill="#fff" />
      {set.map((topic, i) => {
        const result = shown(topic);
        const on = active === topic;
        const angle = turn((i + 0.5) / set.length);
        const side = Math.cos(angle);
        const anchor = Math.abs(side) < 0.2 ? "middle" : side > 0 ? "start" : "end";
        const [x, y] = place(124, angle, 200);
        const [labelX, labelY] = place(on ? 163 : 158, angle, 200);
        const dimmed = wheel.reasonFilter !== null && setReason(state, skill, topic) !== wheel.reasonFilter;
        return (
          <g key={topic} className={`phh-topic ${dimmed ? "phh-is-dim" : ""}`} style={{ "--i": i } as CSSProperties} role="button" tabIndex={0} aria-pressed={wheel.picked === topic} aria-label={`${topicName(skill, topic)}, ${lower(label[result])}`} onClick={() => pick(topic)} onKeyDown={event => onKey(event, topic)}>
            <path d={slice(i, set.length, 124, set.length > 1 ? 0.035 : 0.001, 200)} stroke={colour[result]} strokeWidth={on ? 42 : 34} fill="none" />
            {result === "strong" && <path {...tick} d={`M${x - 6} ${y}l4 5 8-9`} strokeWidth="3" />}
            {result === "weak" && <text x={x} y={y + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill="#5A3805">!</text>}
            <text className="phh-topic-name" x={labelX} y={labelY + 5} textAnchor={anchor} fontSize="14.5" fontWeight={on ? 750 : 600}>{topicName(skill, topic)}</text>
            {wheel.added[skill].includes(topic) && <text x={labelX} y={labelY + (labelY < 110 ? -12 : 21)} textAnchor={anchor} fontSize="12" fontWeight="750" fill="#1F6FA3">New</text>}
          </g>
        );
      })}
      {finished && <><circle cx="200" cy="155" r="17" fill={colour.strong} /><path {...tick} d="M192 155l6 6 11-12" strokeWidth="3.5" /></>}
      <text x="200" y={finished ? 200 : 190} textAnchor="middle" fontSize="25" fontWeight="650" className="phh-heading-font">{skill}</text>
      <text x="200" y={finished ? 223 : 215} textAnchor="middle" fontSize="15" fontWeight="700" fill={levelColour[finished ? 3 : level]}>{finished ? `${name} finished` : levels[level]}</text>
      <text x="200" y={finished ? 245 : 238} textAnchor="middle" fontSize="13.5" fill="#4D6056">{finished ? `${strong} of ${set.length} strong` : level || strong ? `${name}: ${strong} of ${set.length} strong` : `${set.length} topics`}</text>
    </svg>
  );
}

/* ---------- The card on the right ---------- */
function NextCard({ skill, old }: { skill: string; old: boolean }) {
  const { state, update, preview, notify } = useHome();
  const { wheel } = state;
  const chosen = isJob(state);
  const level = levelOf(state, skill);
  const todo = todoFor(state, skill);
  const { strong, needed, share } = progress(state, skill);
  const mockDone = wheel.mockDone.includes(skill);

  /** Runs the next step with a sample result. */
  const run = (topic?: number) => {
    const place = topic ?? ("topic" in todo ? todo.topic : undefined);
    const step = place === undefined ? "" : !level ? `Check your ${skill} level` : `Check ${lower(topicName(skill, place))} in ${skill}`;
    if (checkForStep(step)?.skill === skill) { preview("The check", step); return; }
    update(draft => {
      if (topic === undefined) act(draft, skill); else practiseTopic(draft, skill, topic);
      draft.wheel.picked = null;
      draft.wheel.reasonFilter = null;
    });
    if (topic !== undefined || todo.kind !== "open") notify("This is a sample result. This topic has no sample questions yet.");
  };
  const openSkill = (name: string) => update(draft => { Object.assign(draft.wheel, { skill: name, picked: null, reasonFilter: null }); });
  const main = (text: string, onClick: () => void) => <button type="button" className="phh-btn-main" onClick={onClick}>{text}</button>;
  const why = (topic: number) => <p><span className="phh-why"><Icon as={reasons[shownReason(state, skill, topic)].icon} />{explain(state, skill, topic)}</span></p>;

  const card = (small: string, title: string, body: ReactNode, time = "") => (
    <div className="phh-wheel-next">
      <small>{small}{time && <em><Icon as={Clock} size={13} /> {time}</em>}</small>
      <h4>{title}</h4>
      {body}
      {level > 0 && (
        <div className="phh-meter">
          <p><span>{chosen ? `For ${currentJob(state).company}` : "For your profiles"}</span><b>{strong} of {needed} topics</b></p>
          <div><i style={{ width: `${share * 100}%` }} /><u /></div>
          <p className={mockDone ? "phh-is-met" : undefined}><i>{mockDone && <Icon as={Check} size={12} />}</i>Good mock interview answer</p>
        </div>
      )}
    </div>
  );

  if (wheel.picked !== null) {
    const topic = wheel.picked;
    const result = resultOf(state, skill, topic);
    if (result === "strong") return card(label.strong, topicName(skill, topic), <>{why(topic)}<button type="button" className="phh-btn-plain" onClick={() => preview("The check", `Check ${lower(topicName(skill, topic))} in ${skill}`)}>Check again</button></>);
    return card(label[result ?? "unchecked"], topicName(skill, topic), <>{why(topic)}{!old && main(result ? "Practise this" : "Check this", () => run(topic))}</>, "5 min");
  }
  if (old) return card(`Set ${wheel.shownSet[skill] + 1}`, "You finished this set", <><p>These topics stay strong when you change the job.</p><button type="button" className="phh-btn-plain" onClick={() => update(draft => { draft.wheel.shownSet[skill] = draft.wheel.sets[skill].length - 1; })}>Back to your set</button></>);
  if (todo.kind === "nextSkill") {
    const next = nextSkill(state, skill);
    return card(level === 3 ? "You reached Ready" : "All topics strong", next ? `Next skill: ${next}` : `Keep ${skill} fresh`, (
      <>
        <p>{next ? `${skill} is strong enough${chosen ? " for this job" : ""}. ${next} ${levelOf(state, next) ? "needs more work" : "is not checked yet"}.` : "Try 3 quick questions in a few weeks."}</p>
        {next && main(`Go to ${next}`, () => openSkill(next))}
        {level === 3 && nextTopics(state, skill).length > 0 && <button type="button" className="phh-link" onClick={() => update(draft => { draft.wheel.keepGoing.push(skill); })}>Keep going with {skill}</button>}
      </>
    ));
  }
  if (todo.kind === "open") {
    const topics = nextTopics(state, skill);
    return card(`Set ${wheel.sets[skill].length + 1} is ready`, `${topics.length} new topics for you`, (
      <>
        <ul className="phh-new-topics">{countReasons(topics, topic => setReason(state, skill, topic)).map(item => <li key={item.reason}><ReasonText {...item} /></li>)}</ul>
        {main("Open next set", () => run())}
      </>
    ));
  }
  if (!("topic" in todo)) return card(`Next for ${skill}`, "Answer one mock interview question", <><p>Show that you can explain it. This is the last step to Ready.</p>{main("Start", () => run())}</>, "3 min");
  if (!level) return card(`Start with ${skill}`, "Find your level", <><p>10 questions. We fill the wheel with your result.</p>{main("Check my level", () => run())}</>, "5 min");
  return card(`Next for ${skill}`, topicStep(skill, todo), <>{why(todo.topic)}{main(todo.kind === "fix" ? "Practise" : "Check", () => run())}</>, "5 min");
}

/** Skill assessment: the skills on the left, one set of up to 8 topics as a wheel, and the next step on the right. */
export function TopicWheel({ solo }: { /** Only the open skill, for its own page in the Skills tab. */ solo?: boolean }) {
  const { state, update, preview } = useHome();
  const { wheel } = state;
  const { skill } = wheel;
  const names = wheelSkills(state);
  const sets = wheel.sets[skill];
  const at = wheel.shownSet[skill];
  const old = at < sets.length - 1;
  const results = (name: string, set: number[]) => set.map((topic): Shown => resultOf(state, name, topic) ?? "unchecked");
  const change = (next: Partial<typeof wheel>) => update(draft => { Object.assign(draft.wheel, { picked: null, reasonFilter: null }, next); });
  const ready = names.filter(name => levelOf(state, name) === 3).length;
  const note = names.some(name => levelOf(state, name))
    ? `${ready} of ${names.length} skills ready for ${isJob(state) ? currentJob(state).company : "your profiles"}`
    : `${profileSkillCount} skills from your profile, none checked yet`;
  return (
    <Section id="skills" title={solo ? "Topics" : "Skill assessment"} note={solo ? "Press a topic to practise it" : note} aside={<ul className="phh-wheel-key">{(["strong", "weak", "unchecked"] as const).map(result => <li key={result}><i style={{ background: colour[result] }} />{label[result]}</li>)}</ul>}>
      <div className={`phh-wheel-grid ${solo ? "phh-is-solo" : ""}`}>
        {!solo && <div>
          <ul className="phh-wheel-skills">
            {names.map(name => (
              <li key={name}>
                <button type="button" aria-pressed={name === skill} onClick={() => change({ skill: name })}>
                  <MiniWheel results={results(name, openSet(state, name))} size={44}><text x="25" y="30" textAnchor="middle" fontSize="14" fontWeight="650">{skillLibrary[name].short}</text></MiniWheel>
                  <span><b>{name}</b>{levels[levelOf(state, name)]}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="phh-link phh-wheel-all" onClick={() => preview("The Skills tab")}>See all {profileSkillCount} skills</button>
        </div>}
        <div className="phh-wheel-main">
          <ol className="phh-wheel-sets" aria-label="Sets">
            {sets.map((set, i) => {
              const all = results(skill, set);
              return (
                <li key={i}>
                  <button type="button" aria-pressed={i === at} onClick={() => change({ shownSet: { ...wheel.shownSet, [skill]: i } })}>
                    <MiniWheel results={all} size={26}>{all.every(result => result === "strong") && <path {...tick} d="M17 25l6 6 11-12" stroke={colour.strong} strokeWidth="4" />}</MiniWheel>Set {i + 1}
                  </button>
                </li>
              );
            })}
            {hasMore(state, skill) && <li className="phh-wheel-set-next"><i />Next set</li>}
          </ol>
          <Wheel skill={skill} set={sets[at]} old={old} />
          {old ? <p className="phh-wheel-old">{strongTopics(state, skill)} topics strong in {skill}</p> : (
            <ul className="phh-wheel-reasons" aria-label="Why these topics">
              {countReasons(sets[at], topic => setReason(state, skill, topic)).map(item => (
                <li key={item.reason}><button type="button" aria-pressed={wheel.reasonFilter === item.reason} onClick={() => change({ reasonFilter: wheel.reasonFilter === item.reason ? null : item.reason })}><ReasonText {...item} /></button></li>
              ))}
            </ul>
          )}
        </div>
        <NextCard skill={skill} old={old} />
      </div>
    </Section>
  );
}
