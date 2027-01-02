import type { ArtName } from "../components/Art";
import { today, yesterday } from "./dates";
import { allProfiles } from "./jobs";
import type { Job } from "./jobs";
import type { PlanState } from "./schedule";
import { act, emptyWheel, refit, startWheel } from "./topic-sets";
import type { WheelState } from "./topic-sets";

/** The five cases of Home. Each one is its own page in the design space. */
export type HomeCase = "new" | "none" | "soon" | "today" | "after";

type Tone = "violet" | "green" | "blue" | "amber";
export type PastPractice = { kind: "speak" | "check" | "mock" | "example"; name: string; date: string; result: string; tone: Tone; job: number };
export type Unfinished = { art: ArtName; name: string; note: string; part: number };
export type AfterStep = "notes" | "thanks";

export type HomeState = {
  page: HomeCase;
  jobs: Job[];
  /** The application or interview that the page follows. */
  current: number;
  past: PastPractice[];
  unfinished: Unfinished[];
  minutes: number;
  week: boolean[];
  choice: number;
  after: AfterStep[];
  checklist: boolean[];
  opened: boolean[];
  waiting: boolean;
  wheel: WheelState;
};

/** What one page passes to the next, for example after "I've finished my interview". */
export type Handover = { finishedToday?: boolean; nextRound?: boolean; waiting?: boolean; message?: string; /** The plan a new user just made. */ plan?: PlanState; /** The user wrote down what they were asked. */ asked?: boolean; /** Opens a check, and says where it was started. */ check?: { id: string; from: "Home" | "Practice plan"; /** The step of the plan. */ step?: string }; /** Opens the speaking practice for a step, and says where it was started. */ speak?: { name: string; from: "Home" | "Practice plan"; step?: string } };

const job = (role: string, company: string, rest: Partial<Job> = {}): Job =>
  ({ role, company, stage: "", round: "", date: "", time: "", done: [], practisedToday: false, finished: false, ...rest });
const northstar = (rest: Partial<Job>) => job("Senior Frontend Developer", "Northstar Labs", rest);
const applications = (first: string) => [
  job(allProfiles, ""),
  job("Senior Frontend Developer", "Northstar Labs", { stage: first }),
  job("Software Engineer", "Vertex Labs", { stage: "Shortlisted" }),
  job("UI Engineer", "Cloud Technologies", { stage: "Applied" }),
];
const otherInterviews = () => [
  job("Software Engineer", "Vertex Labs", { round: "Recruiter screening", date: "2026-11-05", time: "15:30", done: ["speak"] }),
  job("UI Engineer", "Cloud Technologies", { round: "Hiring manager round", date: "2026-11-10", done: ["speak"] }),
];

const spoke: PastPractice = { kind: "speak", name: "Explain a project you led", date: today, result: "1 thing to fix", tone: "amber", job: 0 };
const checked: PastPractice = { kind: "check", name: "React check", date: yesterday, result: "7 of 10 right", tone: "blue", job: 0 };
const mocked: PastPractice = { kind: "mock", name: "Mock interview with Kofi", date: "2026-10-26", result: "Feedback ready", tone: "violet", job: 0 };
const wrote: PastPractice = { kind: "example", name: "Example: a project you led", date: "2026-10-24", result: "Saved", tone: "green", job: 0 };

const openCheck: Unfinished = { art: "test", name: "TypeScript check", note: "Question 4 of 10", part: 0.3 };
const openMock: Unfinished = { art: "chat", name: "Mock interview with Kofi", note: "Question 2 of 3", part: 0.33 };
const openExample: Unfinished = { art: "note", name: "Example: a mistake you made", note: "Part 2 of 3", part: 0.33 };

/** What changes from case to case, and how much was practised in each skill. */
const samples: Record<HomeCase, () => Pick<HomeState, "jobs"> & Partial<HomeState> & { practised?: [skill: string, times: number][] }> = {
  new: () => ({ jobs: applications("Interviewing"), past: [], minutes: 0, week: Array(7).fill(false) }),
  none: () => ({ jobs: applications("Shortlisted"), unfinished: [openCheck, openExample], practised: [["React", 3], ["JavaScript", 2], ["HTML & CSS", 1]] }),
  soon: () => ({
    jobs: [northstar({ round: "Technical round", date: "2026-11-02", time: "11:00", done: ["check1", "speak"], practisedToday: true }), ...otherInterviews()],
    past: [spoke, { ...spoke, date: yesterday, result: "All clear", tone: "green", job: 1 }, checked, { ...mocked, job: 2 }, wrote],
    unfinished: [openCheck, openMock, openExample],
    practised: [["React", 2], ["JavaScript", 2], ["TypeScript", 1]],
  }),
  today: () => ({
    jobs: [northstar({ round: "Technical round", date: today, time: "16:00", done: ["check1", "speak", "check2", "mock"] }), ...otherInterviews()],
    practised: [["React", 7]],
  }),
  after: () => ({
    jobs: [northstar({ round: "Technical round", date: yesterday, time: "16:00", finished: true }), ...otherInterviews()],
    unfinished: [openCheck],
    practised: [["React", 7], ["HTML & CSS", 5], ["JavaScript", 1], ["TypeScript", 1]],
  }),
};

export function startHome(page: HomeCase, handover: Handover = {}): HomeState {
  const { practised = [], ...sample } = samples[page]();
  const state: HomeState = {
    page, current: 0, past: [checked, mocked, wrote], unfinished: [], minutes: 25, week: [true, false, true, false, false, false, false],
    choice: 0, after: [], checklist: [false, false, false, false], opened: [false, false, false], waiting: false,
    wheel: emptyWheel(), ...sample,
  };
  startWheel(state);
  practised.forEach(([skill, times]) => { for (let i = 0; i < times; i++) act(state, skill); });

  if (handover.asked) { state.wheel.asked.React = [12]; state.wheel.reasons.React[12] = "asked"; }
  if (handover.finishedToday) state.jobs[0].date = today;
  if (handover.nextRound) {
    Object.assign(state.jobs[0], { round: "Hiring manager round", date: "2026-11-04", time: "14:00", done: [], practisedToday: false });
    state.past.forEach(item => { if (item.job === 0) item.job = -1; });
  }
  if (handover.waiting) { state.current = 1; state.waiting = true; refit(state); }
  return state;
}

/** The place of the last practice of this kind for the chosen interview. */
export const lastPast = (state: HomeState, kind: PastPractice["kind"]) => state.past.find(item => item.job === state.current && item.kind === kind);
