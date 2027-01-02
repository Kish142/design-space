import type { ArtName } from "../components/Art";
import { addDays, dayName, daysLeft, lower, today } from "./dates";
import { lastPast } from "./home-state";
import type { HomeState } from "./home-state";
import { paces, unknownRound } from "./answers";
import type { Answers, Hard } from "./answers";
import { currentJob, fitFor, interviewers, jobState, knownRole } from "./jobs";
import { explain, levelOf, levels, topicName, todoFor, topicStep, resultOf } from "./topic-sets";

export type StepKind = "check" | "speak" | "mock" | "write";
export type PlanStep = { id: string; kind: StepKind; art: ArtName; name: string; why: string; minutes: number; done: boolean; when: string; date: string };

/** The screen behind each kind of step. The mock interview and some writing steps are not designed yet. */
export const stepScreen: Record<StepKind, string> = { check: "The check", speak: "The speaking practice", mock: "The mock interview", write: "This step" };

export const stepArt: Record<StepKind, ArtName> = { check: "test", speak: "mic", mock: "chat", write: "note" };
/** The names stay natural for a role that is not in the profile. */
const levelStep = (role: string, skill: string) => (knownRole(role) ? `Check your ${skill} level` : `Check your ${skill}`);
const projectStep = (role: string, skill: string) => (knownRole(role) ? `Explain a project that used ${skill}` : "Explain a project you led");

export type Draft = [id: string, kind: StepKind, name: string, why: string, minutes: number];

function draftSteps(state: HomeState): Draft[] {
  const job = currentJob(state);
  const { skills: [first, second], why } = fitFor(job.role);

  if (job.date && jobState(job) === "after") {
    /* Custom hooks came up in the sample interview. */
    const asked = 12;
    const next = todoFor(state, "JavaScript");
    return [
      ["asked", "check", `${resultOf(state, "React", asked) === "weak" ? "Practise" : "Check"} ${lower(topicName("React", asked))}`, `They asked this ${daysLeft(job.date) === 0 ? "today" : "yesterday"}`, 5],
      ["speak", "speak", "Answer the hard question again", "You marked it in your notes", 5],
      ["next", "check", "topic" in next ? topicStep("JavaScript", next) : "Check your JavaScript level", "topic" in next ? explain(state, "JavaScript", next.topic) : "It is next in your set", 5],
      ["mock", "mock", "Mock interview with a hiring manager", "This is often the next round", 10],
    ];
  }
  if (!job.date) {
    const next = todoFor(state, first);
    return [
      ["topic", "check", "topic" in next ? `${topicStep(first, next)} in ${first}` : `Check your ${first} level`, "topic" in next ? explain(state, first, next.topic) : why[0], 5],
      ["speak", "speak", `Explain a project that used ${first}`, "Interviewers ask how you used a skill", 5],
      ["check2", "check", `Check your ${second} level`, why[1], 5],
      ["mock", "mock", "Try a short mock interview", "It brings the other steps together", 10],
    ];
  }
  if (job.round === "Recruiter screening") return [
    ["speak", "speak", "Introduce yourself in one minute", "A recruiter often starts with this", 5],
    ["why", "write", "Say why you want this job", `Use one fact about ${job.company}`, 5],
    ["pay", "write", "Prepare your pay and notice answer", "Recruiters ask this early", 5],
    ["mock", "mock", "Rehearse with a recruiter", "3 questions, like the real call", 10],
  ];
  if (job.round === "Hiring manager round") return [
    ["speak", "speak", "Explain a project you led", "Hiring managers ask for real work", 5],
    ["example", "write", "Write a disagreement example", "You have none yet", 5],
    ["check1", "check", levelStep(job.role, first), why[0], 5],
    ["mock", "mock", "Rehearse the full round", "With an AI hiring manager", 10],
  ];
  if (job.round === unknownRound) return [
    ["speak", "speak", "Introduce yourself in one minute", "Every kind of interview starts with this", 5],
    ["check1", "check", levelStep(job.role, first), why[0], 5],
    ["why", "write", "Say why you want this job", `Use one fact about ${job.company}`, 5],
    ["mock", "mock", "Rehearse a mixed interview", "A few questions from every round", 10],
  ];
  return [
    ["check1", "check", levelStep(job.role, first), why[0], 5],
    ["speak", "speak", projectStep(job.role, first), "Team leads ask how you used a skill", 5],
    ["check2", "check", levelStep(job.role, second), why[1], 5],
    ["mock", "mock", "Rehearse the full round", `With an AI ${lower(interviewers[job.round])}`, 10],
  ];
}

/** The four steps of a plan, spread over the days that are left. The rehearsal comes last, on the day before the interview. */
export function planFor(state: HomeState): PlanStep[] {
  const job = currentJob(state);
  const before = job.date !== "" && jobState(job) === "soon";
  const isToday = job.date !== "" && jobState(job) === "today";
  const drafts = draftSteps(state);
  const open = drafts.filter(([id]) => !job.done.includes(id));
  const first = job.practisedToday && daysLeft(job.date) !== 1 ? 1 : 0;
  const last = before ? Math.max(first, daysLeft(job.date) - 1) : first + 2 * (open.length - 1);
  return drafts.map(draft => {
    const [id, kind, name, why, minutes] = draft;
    const place = open.indexOf(draft);
    const day = place === open.length - 1 ? last : first + Math.floor((place * (last - first)) / Math.max(1, open.length - 1));
    return { id, kind, art: id === "why" ? "role" : stepArt[kind], name, why, minutes, done: place < 0, when: place < 0 || isToday ? "" : dayName(addDays(today, day)), date: addDays(today, day) };
  });
}

/** Which steps help with the thing the user finds hardest. */
export const helpsWith: Record<Exclude<Hard, "">, (id: string, kind: StepKind) => boolean> = {
  skills: (_, kind) => kind === "check",
  work: (_, kind) => kind === "speak",
  examples: id => id.startsWith("example"),
  pay: id => id === "pay",
};
const stepCount = [4, 6, 7, 9];

/** The plan without an interview. More time a day gives more steps, and the hardest thing comes first. */
export function generalSteps(state: HomeState, { role, pace, hard }: Answers): Draft[] {
  const { skills: [first, second], why } = fitFor(role);
  const next = knownRole(role) ? todoFor(state, first) : undefined;
  const size = paces.findIndex(([minutes]) => minutes === pace);
  const drafts: Draft[] = [
    next && "topic" in next ? ["check1", "check", `${topicStep(first, next)} in ${first}`, explain(state, first, next.topic), 5] : ["check1", "check", levelStep(role, first), why[0], 5],
    ["speak", "speak", projectStep(role, first), knownRole(role) ? "Interviewers ask how you used a skill" : "Interviewers ask about real work", 5],
    ["check2", "check", levelStep(role, second), why[1], 5],
    ["intro", "speak", "Introduce yourself in one minute", "Most interviews start with this", 5],
    ["example", "write", "Write an example: a problem you solved", "Interviewers ask for real examples", 5],
    ["pay", "write", "Prepare your pay and notice answer", "Recruiters ask this early", 5],
    ["example2", "write", "Write an example: a mistake you made", "It is asked in many interviews", 5],
    ["ask", "write", "Prepare three questions to ask them", "Most interviews end with your questions", 5],
  ];
  const order = hard ? [...drafts.filter(([id, kind]) => helpsWith[hard](id, kind)), ...drafts.filter(([id, kind]) => !helpsWith[hard](id, kind))] : drafts;
  return [...order.slice(0, stepCount[size] - 1), ["mock", "mock", "Try a short mock interview", "It brings the other steps together", [5, 10, 15, 20][size]]];
}

export type RoundCheck = { name: string; note: string; ready: boolean; level: number; kind: StepKind };

/** What this round checks. Plain checks, never a percentage or a promise. */
export function roundChecks(state: HomeState): RoundCheck[] {
  const job = currentJob(state);
  const { skills } = fitFor(job.role);
  const skill = (name: string): RoundCheck => ({ name, note: levels[levelOf(state, name)], ready: levelOf(state, name) === 3, level: levelOf(state, name), kind: "check" });
  const step = (id: string, name: string, kind: StepKind): RoundCheck => {
    const ready = job.done.includes(id);
    return { name, note: ready ? "Done" : "Not done yet", ready, level: ready ? 3 : 0, kind };
  };
  const rehearsal = step("mock", "One rehearsal", "mock");
  if (job.round === "Recruiter screening") return [step("speak", "Introduce yourself", "speak"), step("why", "Why this job", "write"), step("pay", "Pay and notice", "write"), rehearsal];
  if (job.round === "Hiring manager round") return [step("speak", "Explain a project", "speak"), step("example", "A disagreement example", "write"), skill(skills[0]), rehearsal];
  return [...[...new Set([...skills, "JavaScript", "TypeScript"])].slice(0, 3).map(skill), step("speak", "Explain a project", "speak"), rehearsal];
}

/** One thing to fix from the last practice for this interview. */
export function thingToFix(state: HomeState) {
  const spoke = lastPast(state, "speak");
  if (spoke && spoke.result !== "All clear") return "end your answer with a result";
  return lastPast(state, "mock") ? "say what you did, not only “we”" : undefined;
}
