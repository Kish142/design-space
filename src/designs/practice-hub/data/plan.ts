import type { ArtName } from "../components/Art";
import { addDays, dayName, daysLeft, lower, today } from "./dates";
import { lastPast } from "./home-state";
import type { HomeState } from "./home-state";
import { currentJob, fitFor, interviewers, jobState } from "./jobs";
import { explain, levelOf, levels, topicName, todoFor, topicStep, resultOf } from "./topic-sets";

export type StepKind = "check" | "speak" | "mock" | "write";
export type PlanStep = { id: string; kind: StepKind; art: ArtName; name: string; why: string; minutes: number; done: boolean; when: string };

/** The screen behind each kind of step. None of them is designed yet. */
export const stepScreen: Record<StepKind, string> = { check: "The check", speak: "The speaking practice", mock: "The mock interview", write: "This step" };

const art: Record<StepKind, ArtName> = { check: "test", speak: "mic", mock: "chat", write: "note" };
type Draft = [id: string, kind: StepKind, name: string, why: string, minutes: number];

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
    ["check1", "check", `Check your ${first} level`, why[0], 5],
    ["mock", "mock", "Rehearse the full round", "With an AI hiring manager", 10],
  ];
  return [
    ["check1", "check", `Check your ${first} level`, why[0], 5],
    ["speak", "speak", `Explain a project that used ${first}`, "Team leads ask how you used a skill", 5],
    ["check2", "check", `Check your ${second} level`, why[1], 5],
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
    return { id, kind, art: id === "why" ? "role" : art[kind], name, why, minutes, done: place < 0, when: place < 0 || isToday ? "" : dayName(addDays(today, day)) };
  });
}

/** Days between the steps of the first plan, for each choice of time a day. */
const gaps = { 5: [0, 2, 4, 6], 10: [0, 1, 2, 3], 15: [0, 0, 1, 1] };

export function firstPlan(state: HomeState): PlanStep[] {
  const { skills: [first, second], why } = fitFor(currentJob(state).role);
  const drafts: Draft[] = [
    ["check1", "check", `Check your ${first} level`, why[0], 5],
    ["speak", "speak", `Explain a project that used ${first}`, "Interviewers ask how you used a skill, not only if you know it", 5],
    ["check2", "check", `Check your ${second} level`, why[1], 5],
    ["mock", "mock", "Try a short mock interview", "It brings the first three steps together", 10],
  ];
  return drafts.map(([id, kind, name, why, minutes], i) => ({ id, kind, art: art[kind], name, why, minutes, done: false, when: dayName(addDays(today, gaps[state.minutesPerDay][i])) }));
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
