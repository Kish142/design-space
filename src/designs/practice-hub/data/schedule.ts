import type { ArtName } from "../components/Art";
import { startAnswers } from "./answers";
import type { Answers, Hard, Interview } from "./answers";
import { addDays, dayName, daysLeft, formatDate, today, yesterday } from "./dates";
import { startHome } from "./home-state";
import type { HomeCase, HomeState, PastPractice } from "./home-state";
import type { Job } from "./jobs";
import { generalSteps, helpsWith, planFor, stepArt } from "./plan";
import type { PlanStep, StepKind } from "./plan";

export type PlanItem = {
  id: string;
  kind: StepKind;
  art: ArtName;
  name: string;
  why: string;
  minutes: number;
  day: string;
  /** The day the plan chose. The user can move a step away from it. */
  planned: string;
  /** The last day that still helps. Empty when there is no interview. */
  latest: string;
  /** Interviews this step counts for, as places in the job list. */
  jobs: number[];
  done: boolean;
  result: string;
  moved: boolean;
};

/** The cases of the Practice plan: the same as Home, one for the plan a new user just made, and one for an interview that ResKit finds. */
export type PlanCase = HomeCase | "found" | "ready";

export const homeCase = (page: PlanCase): HomeCase => (page === "found" ? "none" : page === "ready" ? "new" : page);

export type PlanState = {
  home: HomeState;
  /** The same list as in home. */
  jobs: Job[];
  answers: Answers;
  items: PlanItem[];
  /** Ids of the steps the user took out. */
  removed: string[];
};

export const weekday = (date: string) => (new Date(date).getUTCDay() + 6) % 7;
export const shortDay = (date: string) => (date === today ? "Today" : formatDate(date, { weekday: "short" }));
export const interviewsOf = (state: PlanState) => state.jobs.map((job, index) => ({ job, index })).filter(({ job }) => job.date);
const byDay = (a: PlanItem, b: PlanItem) => a.day.localeCompare(b.day);
export const openItems = (state: PlanState) => state.items.filter(item => !item.done).sort(byDay);
export const minutesOn = (items: PlanItem[], day: string) => items.filter(item => !item.done && item.day === day).reduce((sum, item) => sum + item.minutes, 0);

/** Days a step can be on: days the user practises, before its interview. General steps leave the last week before an interview free. */
function freeDays(state: PlanState, item: PlanItem) {
  const dates = interviewsOf(state).filter(({ job }) => !job.finished).map(({ job }) => job.date);
  const busy = (day: string) => dates.some(date => day === date || (!item.jobs.length && day < date && day >= addDays(date, -7)));
  return Array.from({ length: 42 }, (_, i) => addDays(today, i)).filter(day => (!item.latest || day <= item.latest) && state.answers.days[weekday(day)] && !busy(day));
}

/** Seven of those days to choose from, with the day it is on now. */
export function moveDays(state: PlanState, item: PlanItem) {
  const days = freeDays(state, item);
  const start = Math.max(0, Math.min(days.indexOf(item.day) - 3, days.length - 7));
  return days.slice(start, start + 7);
}

/** Puts every open step on a day that fits. Steps the user moved stay where they are. */
export function arrange(state: PlanState) {
  const placed = state.items.filter(item => !item.done && item.moved && state.answers.days[weekday(item.day)]);
  const rest = state.items.filter(item => !item.done && !placed.includes(item)).sort((a, b) => (a.latest || "9").localeCompare(b.latest || "9") || a.planned.localeCompare(b.planned));
  for (const item of rest) {
    const choices = freeDays(state, item);
    const fits = (day: string) => minutesOn(placed, day) === 0 || minutesOn(placed, day) + item.minutes <= state.answers.pace;
    const later = choices.filter(day => day >= item.planned);
    const earlier = choices.filter(day => day < item.planned).reverse();
    item.day = later.find(fits) ?? earlier.find(fits) ?? later[0] ?? earlier[0] ?? item.planned;
    item.moved = false;
    placed.push(item);
  }
}

const pastKind: Record<PastPractice["kind"], [StepKind, ArtName]> = { speak: ["speak", "mic"], check: ["check", "test"], mock: ["mock", "chat"], example: ["write", "note"] };

function doneItems(home: HomeState): PlanItem[] {
  return home.past.map((item, i) => {
    const [kind, art] = pastKind[item.kind];
    return { id: `done${i}`, kind, art, name: item.name, why: "You finished this step", minutes: kind === "mock" ? 10 : 5, day: item.date, planned: item.date, latest: "", jobs: home.jobs[item.job]?.date ? [item.job] : [], done: true, result: item.result, moved: false };
  });
}

/** With less time left, only the most useful steps stay. The rehearsal always does. */
function useful(steps: PlanStep[], left: number, hard: Hard) {
  const rehearsal = steps[steps.length - 1];
  const rest = steps.slice(0, -1);
  const order = hard ? [...rest.filter(({ id, kind }) => helpsWith[hard](id, kind)), ...rest.filter(({ id, kind }) => !helpsWith[hard](id, kind))] : rest;
  return left < 1 ? [] : [...order.slice(0, left === 1 ? 1 : left < 4 ? 2 : 3), rehearsal].filter(step => !step.done);
}

/** The steps of one interview, spread over its last week. They all end on the day before it. */
function interviewSteps({ home, answers }: PlanState, index: number): PlanItem[] {
  const job = home.jobs[index];
  const left = daysLeft(job.date);
  const all = planFor({ ...home, current: index });
  const steps = job.finished ? all : useful(all, left, answers.hard);
  const from = Math.max(job.practisedToday && left > 1 ? 1 : 0, left - 7);
  return steps.map(({ id, kind, art, name, why, minutes, date }, i) => {
    const planned = job.finished ? date : addDays(today, from + Math.floor((i * (left - 1 - from)) / Math.max(1, steps.length - 1)));
    return { id: `${index}-${id}`, kind, art, name, why, minutes, day: planned, planned, latest: job.finished ? "" : addDays(job.date, -1), jobs: [index], done: false, result: "", moved: false };
  });
}

/** Makes every open step again from the answers and the interviews. Finished, removed and moved steps are kept. */
export function makePlan(state: PlanState) {
  const { home, answers } = state;
  const done = state.items.filter(item => item.done);
  const before = state.items.filter(item => !item.done && item.moved);
  const items: PlanItem[] = [];
  const add = (item: PlanItem) => {
    /* A check that is done for one interview also counts for the others. */
    const isDone = done.some(({ id, kind, name }) => id === item.id || (kind === "check" && name === item.name)) || state.removed.includes(item.id);
    const same = items.find(({ kind, name }) => kind === item.kind && name === item.name && kind !== "mock");
    if (same) same.jobs.push(...item.jobs);
    else if (!isDone) items.push(item);
  };
  const meetings = interviewsOf(state).filter(({ job }) => daysLeft(job.date) >= 0 && !job.finished).sort((a, b) => a.job.date.localeCompare(b.job.date));
  interviewsOf(state).filter(({ job }) => job.finished && home.after.includes("notes")).forEach(({ index }) => interviewSteps(state, index).forEach(add));
  const checked = meetings.flatMap(({ job, index }) => planFor({ ...home, current: index }).filter(step => step.kind === "check" && job.done.includes(step.id)).map(step => step.name));
  meetings.forEach(({ index }) => interviewSteps(state, index).filter(item => !checked.includes(item.name)).forEach(add));
  generalSteps(home, answers).forEach(([id, kind, name, why, minutes]) => {
    if (!checked.includes(name)) add({ id: `general-${id}`, kind, art: stepArt[kind], name, why, minutes, day: today, planned: today, latest: "", jobs: [], done: false, result: "", moved: false });
  });
  for (const item of items) {
    const old = before.find(({ id }) => id === item.id);
    if (old && freeDays(state, item).includes(old.day)) Object.assign(item, { day: old.day, moved: true });
  }
  state.items = [...done, ...items];
  arrange(state);
}

export function startPlan(page: PlanCase, notesWritten = false): PlanState {
  const home = startHome(homeCase(page));
  if (notesWritten) home.after = ["notes"];
  const state: PlanState = { home, jobs: home.jobs, answers: startAnswers(homeCase(page) === "new" ? 10 : 15), items: doneItems(home), removed: [] };
  makePlan(state);
  return state;
}

/** Adds an interview, or changes the one at this place in the list. */
export function saveInterview(state: PlanState, { company, role, round, date, time }: Interview, place?: number) {
  /* An application that has no interview yet becomes this interview. */
  const index = place ?? state.jobs.findIndex(job => job.company === company && !job.date);
  const old = state.jobs[index];
  const job: Job = { role, company, stage: "", round, date, time, done: old && old.round === round ? old.done : [], practisedToday: old?.practisedToday ?? false, finished: false };
  if (old) state.jobs[index] = job;
  else state.jobs.push(job);
  makePlan(state);
}

export function cancelInterview(state: PlanState, index: number) {
  Object.assign(state.jobs[index], { date: "", time: "", round: "", stage: "Applied" });
  makePlan(state);
}

/** Saves a result in the plan. A topic or an answer that still needs practice comes back in two days. */
export function saveResult(state: PlanState, id: string, result: string, strong: boolean) {
  const plan = structuredClone(state);
  const item = plan.items.find(step => step.id === id);
  if (!item) return plan;
  if (!strong) {
    const day = addDays(today, 2);
    plan.items.push({ ...item, id: `${id}-again`, why: item.kind === "speak" ? "Your answer was not clear yet" : "Some answers were not right yet", day, planned: day, moved: false });
  }
  Object.assign(item, { done: true, day: today, result });
  arrange(plan);
  return plan;
}

/** The next open steps as cards for Home. */
export const nextCards = (state: PlanState): PlanStep[] =>
  openItems(state).slice(0, 4).map(({ id, kind, art, name, why, minutes, day }) => ({ id, kind, art, name, why, minutes, done: false, when: dayName(day), date: day }));

/** What the plan would be with these answers, before the user saves them. */
export function outcomeText(state: PlanState, answers: Answers, interview?: Interview) {
  const draft = structuredClone(state);
  draft.answers = answers;
  if (interview) saveInterview(draft, interview);
  else makePlan(draft);
  const next = interviewsOf(draft).map(({ job }) => job).filter(job => job.date > today && !job.finished).sort((a, b) => a.date.localeCompare(b.date))[0];
  const open = openItems(draft);
  const steps = next ? open.filter(item => item.day < next.date) : open;
  const last = steps[steps.length - 1];
  if (!last) return "Your steps start after your interview.";
  const count = `${steps.length} ${steps.length === 1 ? "step" : "steps"}`;
  return next ? `That gives you ${count} before your interview ${whenText(next.date)}.` : `You finish your first ${count} ${whenText(last.day)}.`;
}

/** What a new interview does to the plan, in two short sentences. */
export function addedText(before: PlanState, after: PlanState, company: string) {
  const index = after.jobs.findIndex(job => job.company === company && job.date);
  const steps = openItems(after).filter(item => item.jobs.includes(index)).length;
  const moved = openItems(before).some(({ id, day }) => after.items.some(item => item.id === id && !item.done && item.day > day));
  const first = steps ? `${steps} ${steps === 1 ? "step gets" : "steps get"} you ready before it.` : "It is today, so there is only a short warm-up.";
  return moved ? `${first} Your other steps moved to later days.` : first;
}

export const whenText = (day: string) => (day === yesterday ? "yesterday" : day === today ? "today" : daysLeft(day) === 1 ? "tomorrow" : daysLeft(day) < 7 ? `on ${formatDate(day, { weekday: "long" })}` : `on ${formatDate(day, { day: "numeric", month: "short" })}`);
