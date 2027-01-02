import { lower } from "./dates";
import type { HomeState } from "./home-state";
import { currentJob, fitFor, isJob } from "./jobs";
import { skillLibrary } from "./topic-library";
import type { Skill } from "./topic-library";

/** A topic with no result yet is not in `results`. */
export type TopicResult = "strong" | "weak";
export type Reason = "asked" | "job" | "weak" | "mock" | "basic" | "project" | "next";

export type WheelState = {
  skill: string;
  results: Record<string, Record<number, TopicResult>>;
  /** Every set so far, as topic numbers. The last one is the open set. */
  sets: Record<string, number[][]>;
  shownSet: Record<string, number>;
  reasons: Record<string, Record<number, Reason>>;
  /** Topics that came in because of the chosen job. */
  added: Record<string, number[]>;
  /** Skills with a good mock interview answer. */
  mockDone: string[];
  /** Ready skills the user wants to keep practising. */
  keepGoing: string[];
  /** Topics that came up in a real interview. */
  asked: Record<string, number[]>;
  picked: number | null;
  reasonFilter: Reason | null;
  /** Changes when a new wheel should draw itself in. */
  drawn: number;
};

const setSize = 8;
const skills = Object.values(skillLibrary);
const jobTags: Record<string, string> = { "Senior Frontend Developer": "n", "Software Engineer": "v", "UI Engineer": "c" };

/** The order here is also the order in which topics are chosen for the next set. */
export const reasonOrder: Reason[] = ["asked", "job", "weak", "mock", "basic", "project", "next"];

export const resultOf = (state: HomeState, skill: string, topic: number) => state.wheel.results[skill][topic];
const isStrong = (state: HomeState, skill: string, topic: number) => resultOf(state, skill, topic) === "strong";

/* ---------- Level ---------- */
const neededTopics = ({ topics }: Skill, tag: string) => topics.flatMap((topic, i) => (topic.tags.includes(tag) ? [i] : []));
const jobTag = (state: HomeState) => jobTags[currentJob(state).role] ?? "p";

/** How many of the topics that the job needs are strong. */
export function progress(state: HomeState, skill: string) {
  const needed = neededTopics(skillLibrary[skill], jobTag(state));
  const strong = needed.filter(i => isStrong(state, skill, i)).length;
  return { strong, needed: needed.length, share: needed.length ? strong / needed.length : 0 };
}

export const levels = ["Not checked", "Starting", "Developing", "Ready"] as const;

/** Half of the needed topics is Developing. 80% and a good mock interview answer is Ready. */
export function levelOf(state: HomeState, skill: string): 0 | 1 | 2 | 3 {
  if (!Object.keys(state.wheel.results[skill]).length) return 0;
  const { share } = progress(state, skill);
  return share >= 0.8 && state.wheel.mockDone.includes(skill) ? 3 : share >= 0.5 ? 2 : 1;
}

/* ---------- Sets ---------- */
function findReason(state: HomeState, skill: string, i: number): Reason {
  const topic = skillLibrary[skill].topics[i];
  const tag = jobTag(state);
  if (state.wheel.asked[skill]?.includes(i)) return "asked";
  if (tag !== "p" && topic.tags.includes(tag)) return "job";
  if (resultOf(state, skill, i) === "weak") return "weak";
  if (state.wheel.mockDone.includes(skill) && topic.tags.includes("m")) return "mock";
  if (topic.level === 1) return "basic";
  return topic.tags.includes("x") ? "project" : "next";
}

/** Why a topic is in its set. A topic outside the open set has none saved, so it is worked out again. */
export const setReason = (state: HomeState, skill: string, i: number) => state.wheel.reasons[skill][i] ?? findReason(state, skill, i);

/** The reason to show for one topic. A wrong answer matters more than why the topic was chosen. */
export function shownReason(state: HomeState, skill: string, i: number): Reason {
  const reason = setReason(state, skill, i);
  return reason !== "asked" && resultOf(state, skill, i) === "weak" ? "weak" : reason;
}

export function explain(state: HomeState, skill: string, i: number) {
  const { after } = skillLibrary[skill].topics[i];
  const text: Record<Reason, string> = {
    asked: "They asked this in your interview",
    job: `${currentJob(state).company} asks for this`,
    weak: "You got this wrong in the last check",
    mock: "This came up in your mock interview",
    basic: `A basic topic for every ${skill} job`,
    project: "You used this in a project",
    next: after ? `The next step after ${after}` : "The next step up",
  };
  return text[shownReason(state, skill, i)];
}

function ranked(state: HomeState, skill: string) {
  const { topics } = skillLibrary[skill];
  const place = (i: number) => reasonOrder.indexOf(findReason(state, skill, i));
  return topics.map((_, i) => i)
    .filter(i => !isStrong(state, skill, i))
    .sort((a, b) => place(a) - place(b) || topics[a].level - topics[b].level || a - b);
}

/** Topics for the next set, before it is opened. */
export const nextTopics = (state: HomeState, skill: string) => ranked(state, skill).slice(0, setSize);
export const openSet = (state: HomeState, skill: string) => state.wheel.sets[skill].at(-1) ?? [];
export const isFinished = (state: HomeState, skill: string) => openSet(state, skill).every(i => isStrong(state, skill, i));
export const hasMore = (state: HomeState, skill: string) => ranked(state, skill).some(i => !openSet(state, skill).includes(i));
export const strongTopics = (state: HomeState, skill: string) => Object.values(state.wheel.results[skill]).filter(result => result === "strong").length;

export const countReasons = (topics: number[], reasonFor: (i: number) => Reason) =>
  reasonOrder.map(reason => ({ reason, count: topics.filter(i => reasonFor(i) === reason).length })).filter(({ count }) => count);

const saveReasons = (state: HomeState, skill: string, set: number[]) => {
  state.wheel.reasons[skill] = Object.fromEntries(set.map(i => [i, findReason(state, skill, i)]));
};

function addSet(state: HomeState, skill: string) {
  const set = nextTopics(state, skill);
  if (!set.length) return;
  saveReasons(state, skill, set);
  state.wheel.sets[skill].push(set);
  state.wheel.shownSet[skill] = state.wheel.sets[skill].length - 1;
  state.wheel.added[skill] = [];
}

/** Another job was chosen. Checked topics stay, and only topics without a result are exchanged. */
export function refit(state: HomeState) {
  const { wheel } = state;
  skills.forEach(({ name }) => {
    const sets = wheel.sets[name];
    const set = openSet(state, name);
    wheel.shownSet[name] = sets.length - 1;
    if (isFinished(state, name)) return;
    const keep = set.filter(i => resultOf(state, name, i));
    const added = ranked(state, name).filter(i => !keep.includes(i)).slice(0, setSize - keep.length);
    const fresh = added.filter(i => !set.includes(i));
    /* A topic that stays keeps its place on the wheel. */
    const next = set.map(i => (keep.includes(i) || added.includes(i) ? i : fresh.shift())).filter(i => i !== undefined).concat(fresh);
    wheel.added[name] = isJob(state) ? next.filter(i => !set.includes(i)) : [];
    sets[sets.length - 1] = next;
    saveReasons(state, name, next);
  });
  wheel.picked = null;
  wheel.reasonFilter = null;
  wheel.drawn++;
}

/* ---------- Next step ---------- */
export type Todo = { kind: "check" | "fix"; topic: number } | { kind: "mock" | "open" | "nextSkill" };

export function todoFor(state: HomeState, skill: string): Todo {
  const set = openSet(state, skill);
  const level = levelOf(state, skill);
  const step = (topic: number): Todo => ({ kind: resultOf(state, skill, topic) === "weak" ? "fix" : "check", topic });
  const asked = state.wheel.asked[skill]?.filter(i => set.includes(i) && !isStrong(state, skill, i)).sort((a, b) => a - b) ?? [];
  if (asked.length) return step(asked[0]);
  if (level === 3 && !state.wheel.keepGoing.includes(skill)) return { kind: "nextSkill" };
  if (isFinished(state, skill)) return { kind: nextTopics(state, skill).length ? "open" : "nextSkill" };
  if (progress(state, skill).share >= 0.8 && !state.wheel.mockDone.includes(skill)) return { kind: "mock" };
  return step(set.find(i => resultOf(state, skill, i) === "weak") ?? set.find(i => !resultOf(state, skill, i)) ?? set[0]);
}

/** Sample results, so the wheel can be followed before the check screen exists. One check covers up to 5 topics. */
export function practiseTopic(state: HomeState, skill: string, topic: number) {
  const results = state.wheel.results[skill];
  if (results[topic] === "weak") { results[topic] = "strong"; return; }
  openSet(state, skill).filter(i => !results[i]).sort((a, b) => Number(b === topic) - Number(a === topic)).slice(0, 5)
    .forEach(i => { results[i] = i % 5 === 2 ? "weak" : "strong"; });
}

/** Saves the result of a real check on the wheel. */
export function saveTopics(state: HomeState, skill: string, topics: { place: number; strong: boolean }[]) {
  topics.forEach(({ place, strong }) => { state.wheel.results[skill][place] = strong ? "strong" : "weak"; });
  Object.assign(state.wheel, { skill, picked: null, reasonFilter: null });
}

/** Do the next step of a skill. */
export function act(state: HomeState, skill: string) {
  const todo = todoFor(state, skill);
  if (todo.kind === "check" || todo.kind === "fix") practiseTopic(state, skill, todo.topic);
  else if (todo.kind === "mock") state.wheel.mockDone.push(skill);
  else if (todo.kind === "open") { addSet(state, skill); state.wheel.drawn++; }
  else state.wheel.keepGoing.push(skill);
}

/* ---------- Skills on the wheel ---------- */
export const wheelSkills = (state: HomeState) =>
  [...new Set([...fitFor(currentJob(state).role).skills, "React", "JavaScript", "HTML & CSS", "TypeScript", "Next.js", "Figma"])];

export const nextSkill = (state: HomeState, skill: string) =>
  wheelSkills(state).filter(name => name !== skill && levelOf(state, name) < 3).sort((a, b) => progress(state, a).share - progress(state, b).share).at(0);

export const topicName = (skill: string, topic: number) => skillLibrary[skill].topics[topic].name;
export const topicStep = (skill: string, todo: Extract<Todo, { topic: number }>) => `${todo.kind === "fix" ? "Practise" : "Check"} ${lower(topicName(skill, todo.topic))}`;

export function emptyWheel(): WheelState {
  const each = <T,>(value: () => T) => Object.fromEntries(skills.map(({ name }) => [name, value()]));
  return {
    skill: "React", results: each(() => ({})), sets: each(() => []), shownSet: each(() => 0), reasons: each(() => ({})), added: each(() => []),
    mockDone: [], keepGoing: [], asked: {}, picked: null, reasonFilter: null, drawn: 0,
  };
}

/** The first set of every skill. */
export const startWheel = (state: HomeState) => skills.forEach(({ name }) => addSet(state, name));
