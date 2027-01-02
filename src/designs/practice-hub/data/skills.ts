import type { ArtName } from "../components/Art";
import { lower, today } from "./dates";
import type { HomeCase, HomeState } from "./home-state";
import { currentJob, fitFor, isJob } from "./jobs";
import { skillLibrary } from "./topic-library";
import { levelOf, progress, resultOf, todoFor, topicStep } from "./topic-sets";

/** The skills that count for all profiles, or for the chosen job. The ones the job asks for most come first. */
export function skillsFor(state: HomeState) {
  const first = fitFor(currentJob(state).role).skills;
  return [...new Set([...first, ...Object.keys(skillLibrary)])].filter(name => progress(state, name).needed > 0);
}

export const weakTopics = (state: HomeState, skill: string) => Object.values(state.wheel.results[skill]).filter(result => result === "weak").length;

/** The skill to work on now: a real interview question first, then a mistake, then the skill that is furthest along, then a new one. */
export function skillToWorkOn(state: HomeState) {
  /* On the interview day, only look at what is strong already. */
  if (currentJob(state).date === today) return skillsFor(state).sort((a, b) => levelOf(state, b) - levelOf(state, a))[0];
  const open = skillsFor(state).filter(name => levelOf(state, name) < 3);
  const asked = skillsFor(state).find(name => state.wheel.asked[name]?.some(i => resultOf(state, name, i) !== "strong"));
  const started = open.filter(name => levelOf(state, name) > 0).sort((a, b) => progress(state, b).share - progress(state, a).share);
  return asked ?? started.find(name => weakTopics(state, name)) ?? started[0] ?? open[0] ?? skillsFor(state)[0];
}

/** The next step of a skill in a few words. */
export function nextText(state: HomeState, skill: string) {
  const todo = todoFor(state, skill);
  if (!levelOf(state, skill)) return "Find your level";
  if ("topic" in todo) return topicStep(skill, todo);
  return todo.kind === "mock" ? "Answer one interview question" : todo.kind === "open" ? "Open the next topics" : "Nothing to do now";
}

/* ---------- Practise your answers ---------- */
/** Words, never a score. A question with no result is not tried yet. */
export type SpeakResult = "Clear" | "Nearly there" | "Needs work";
export type Answer = {
  id: string;
  art: ArtName;
  question: string;
  why: string;
  minutes: number;
  /** The place of the example that answers it, when it needs one. */
  example?: number;
};

const intro: Answer = { id: "intro", art: "mic", question: "Introduce yourself", why: "Most interviews start with this", minutes: 2 };
const resumeLine: Answer = { id: "resume", art: "resume", question: "How did you measure the 35%?", why: "It is a line in your resume", minutes: 3 };
const pay: Answer = { id: "pay", art: "role", question: "Talk about pay and notice", why: "Recruiters ask this early", minutes: 3 };
const led: Answer = { id: "led", art: "note", question: "Tell me about a project you led", why: "Hiring managers ask for real work", minutes: 3, example: 1 };
const disagree: Answer = { id: "disagree", art: "note", question: "Tell me about a disagreement at work", why: "It shows how you work with others", minutes: 3, example: 3 };

/** The questions follow the chosen job: what they got stuck on, then the next round, then the resume. Without a job they are the common ones. */
export function answersFor(state: HomeState): { note: string; answers: Answer[] } {
  const job = currentJob(state);
  const [first] = fitFor(job.role).skills;
  const project: Answer = { id: `project-${first}`, art: "mic", question: `Explain a project that used ${first}`, why: isJob(state) ? `${job.company} asks for ${first}` : "Interviewers ask how you used a skill", minutes: 5 };
  if (!isJob(state)) return { note: "The questions people are asked most, for all your profiles", answers: [intro, project, resumeLine, pay] };
  if (job.finished) return { note: `After your ${lower(job.round)} at ${job.company}`, answers: [
    { id: "asked", art: "chat", question: "Explain when you would write a custom hook", why: "You got stuck on this in your interview", minutes: 3 },
    { ...led, why: "A hiring manager often comes next" }, disagree,
  ] };
  const why: Answer = { id: `why-${job.company}`, art: "role", question: `Why do you want to work at ${job.company}?`, why: "Recruiters ask this in most first calls", minutes: 3 };
  if (job.round === "Technical round") return { note: `For your technical round at ${job.company}`, answers: [project, resumeLine, { id: "unknown", art: "idea", question: "Answer a question you don’t know", why: "Team leads look at how you think", minutes: 5 }] };
  if (job.round === "Hiring manager round") return { note: `For your hiring manager round at ${job.company}`, answers: [led, disagree, { ...why, why: "Hiring managers want a real reason" }] };
  return { note: job.round ? `For your ${lower(job.round)} at ${job.company}` : `For ${job.company}. A recruiter call usually comes first`, answers: [intro, why, pay] };
}
export const startAnswerResults = (page: HomeCase): Record<string, SpeakResult> => (page === "new" ? {} : { intro: "Clear", "project-React": "Nearly there" });

/* ---------- My examples ---------- */
export type ExampleParts = { happened: string; did: string; result: string };
export type Example = ExampleParts & {
  name: string;
  /** What an interviewer asks. One example can answer more than one question. */
  questions: string[];
  /** A question about a line in the resume, to help the user start. The user always writes the answer. */
  hint: string;
  told: boolean;
};
const examples: Omit<Example, "told">[] = [
  { name: "A hard problem", questions: ["Tell me about a hard problem you solved", "Tell me about a time you worked under pressure"], hint: "Your resume says you improved performance by 35%. What was slow, and how did you find it?", happened: "Our product page took six seconds to load on phones, and people left before it opened.", did: "I measured what was slow, loaded the images later and removed code we did not use.", result: "The page opened in under two seconds, and more people stayed on it." },
  { name: "Something you led", questions: ["Tell me about a project you led", "How do you work with a team?"], hint: "Your resume mentions a design system. Who did you work with, and what did you decide?", happened: "Each of our three teams made its own buttons and forms, so the product looked different on every page.", did: "I asked one person from each team to join me, and we agreed on one shared set.", result: "New pages were ready faster, and all three teams still use the set." },
  { name: "A mistake you made", questions: ["Tell me about a mistake you made", "What did you learn from a failure?"], hint: "Think of a release that went wrong. What did you change after it?", happened: "I published a change on a Friday without checking it on a small screen.", did: "I told my team, took the change back and fixed the layout.", result: "" },
  { name: "A disagreement", questions: ["Tell me about a disagreement at work", "How do you handle feedback?"], hint: "Did you and a colleague ever want different things in a design review?", happened: "", did: "", result: "" },
  { name: "Something you learned", questions: ["Tell me about something you learned quickly", "How do you stay up to date?"], hint: "Your resume lists Next.js. How did you learn it, and where did you use it first?", happened: "", did: "", result: "" },
];
export const parts: [keyof ExampleParts, string, string][] = [
  ["happened", "What happened", "Where were you, and what was the problem?"],
  ["did", "What I did", "Say what you did yourself, not only the team"],
  ["result", "The result", "What changed? A number helps, if you have one"],
];
export const partsDone = (example: ExampleParts) => parts.filter(([part]) => example[part].trim()).length;
export const startExamples = (page: HomeCase): Example[] =>
  examples.map((example, i) => ({ ...example, ...(page === "new" ? { happened: "", did: "", result: "" } : {}), told: page !== "new" && i === 1 }));

/** Who the page is made for. */
export const madeFor = (state: HomeState) => (isJob(state) ? currentJob(state).company : "all your profiles");
