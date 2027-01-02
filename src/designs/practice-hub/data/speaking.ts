import { fitFor } from "./jobs";
import { today, yesterday } from "./dates";
import { answersFor, parts } from "./skills";
import type { Answer, Example, SpeakResult } from "./skills";
import type { HomeState } from "./home-state";

/** One part of a good answer. `said` is what the user says in the sample. */
type Part = { name: string; /** A question that helps the user start. */ hint: string; said: string };

/** One saved try. The recording and the transcript stay until the user deletes them. */
export type Recording = { id: number; result: SpeakResult; date: string; /** The user wrote the answer, so there is no sound. */ typed?: boolean; /** The words after the user typed or corrected them. */ text?: string };

const part = (name: string, hint: string, said: string): Part => ({ name, hint, said });
const project = (skill: string) => [
  part("The project", "What was it for, and who used it?", "I worked on a product with three teams. Each team made its own buttons and forms, so the product looked different on every page."),
  part(`How you used ${skill}`, `What did you do yourself with ${skill}?`, `I used ${skill} to build one shared set of buttons and forms. I asked one person from each team to check it with me before we used it.`),
  part("The result", "What changed after that?", "After that, new pages were ready faster, and all three teams still use the set today."),
];

const answerParts: Record<string, Part[]> = {
  intro: [
    part("What you do now", "Your work in one sentence", "I am a frontend developer. I build the part of a product that people see and use, mostly with React and TypeScript."),
    part("Something you did well", "One project that fits this job", "In my last project I helped three teams agree on one shared set of buttons and forms, so new pages were ready faster."),
    part("What you want next", "Why are you talking to them?", "Now I want to work with a team that cares about fast pages, and this role is a good step for that."),
  ],
  resume: [
    part("What the number means", "What was 35% better?", "The 35% is the time our pages took to load. It is an average of all the pages that people open most."),
    part("How you measured it", "Which tool, and when?", "I measured the same pages for two weeks before the change and two weeks after it, on the same kind of phone."),
    part("What you did yourself", "Which part was your work?", "My part was the images and the old code. I made the images smaller and took out code that we did not use."),
  ],
  pay: [
    part("Your range", "The lowest and the highest pay you would take", "I am looking for a range that fits this role, and I am happy to share my numbers with you now."),
    part("Why it is fair", "What do similar jobs pay?", "I looked at what similar roles in this city pay, and I compared that with the work I do today."),
    part("Your notice period", "When can you start?", "My notice period is one month. I can ask my team to let me go earlier if you need me sooner."),
  ],
  why: [
    part("What you know about them", "One fact from their website", "I read about your product and your team on your website, and I tried the product myself last week."),
    part("Why you fit", "What do they ask for that you do every day?", "You ask for someone who builds fast pages, and that is the work I do every day in my job now."),
    part("Why now", "What would you like to do there?", "I want to stay with one product for longer and see how people use the things that I build."),
  ],
  asked: [
    part("What it is", "Say it in one sentence", "A custom hook is a function that takes logic with state out of a component, so the component stays small."),
    part("When you use it", "Which problem does it solve?", "I write one when two components need the same logic. Then I change it in one place and both of them get it."),
    part("A real example", "Where did you write one?", "For example, I made one that knows if the user is online. Two pages used it, and we had one bug less to look for."),
  ],
  unknown: [
    part("Say it openly", "Tell them that you don’t know yet", "I have not used that in a real project yet, so I do not want to guess the answer."),
    part("What you do know", "Something close that you have used", "I have used something close to it. There I first look at which data changes, and who needs to know about it."),
    part("How you would find out", "Your first step", "I would read the documentation, build a small example, and then show it to someone in the team."),
  ],
};
/* A longer way to tell the first example, so it does not sound like reading notes. */
const longer: Record<string, string> = {
  "0-did": "I wanted to know why before I changed anything, so I measured what was slow. It was mostly the pictures and old code. I loaded the images later and removed code we did not use.",
};
const exampleNames = ["What happened", "What you did", "The result"];

/** Two questions with the same example share their recordings. */
export const recordingKey = ({ id, example }: Answer) => (example === undefined ? id : `example-${example}`);

/** What to say, in three parts. With an example, the notes are the facts that the user wrote. */
export function partsFor({ id, example }: Answer, examples: Example[]): (Part & { note?: string })[] {
  if (example !== undefined) return parts.map(([key, , hint], i) => {
    const note = examples[example][key].trim();
    return { name: exampleNames[i], hint, note: note || undefined, said: longer[`${example}-${key}`] && note ? longer[`${example}-${key}`] : note || project("React")[i].said };
  });
  return id.startsWith("project-") ? project(id.slice(8)) : id.startsWith("why-") ? answerParts.why : answerParts[id] ?? answerParts.intro;
}

/** The question for an example that the user wants to tell. */
export const answerForExample = (examples: Example[], example: number): Answer => ({ id: `example-${example}`, art: "note", question: examples[example].questions[0], why: "Interviewers often ask this", minutes: 1, example });

/** The question behind a step such as "Introduce yourself in one minute". */
export function answerForStep(state: HomeState, name: string): Answer | undefined {
  const skill = /project that used (.+)$/.exec(name)?.[1];
  const known = answersFor(state).answers;
  const make = (id: string, question: string, example?: number): Answer => known.find(answer => answer.id === id) ?? { id, art: "mic", question, why: "Interviewers often ask this", minutes: 5, example };
  if (skill) return make(`project-${skill}`, `Explain a project that used ${skill}`);
  if (name.startsWith("Introduce yourself")) return make("intro", "Introduce yourself");
  if (name.startsWith("Explain a project")) return make(`project-${fitFor(state.jobs[state.current].role).skills[0]}`, name);
  if (name.startsWith("Answer the hard question")) return make("asked", "Explain when you would write a custom hook");
  return undefined;
}

/* ---------- Sample transcript and feedback ---------- */
export type Mark = { text: string; note: string; good: boolean };
export type Line = { at: number; pieces: (string | Mark)[] };

const count = (text: string) => text.split(/\s+/).filter(Boolean).length;
const textOf = (piece: string | Mark) => (typeof piece === "string" ? piece : piece.text);

function linesFor(said: string[], result: SpeakResult, again: boolean): (string | Mark)[][] {
  if (result === "Clear") return [[said[0]], [said[1]], [{ text: said[2], note: again ? "You added this" : "Good ending", good: true }]];
  if (result === "Nearly there") return [[{ text: said[0], note: "Good start", good: true }], ["So, um, ", said[1]], ["And, um, yes, that was it."]];
  return [[said[0]], ["Um, and then ", { text: "we did some other things", note: "Say what you did", good: false }, " for a while, um, and there was a lot to do."], [{ text: "It was better after that.", note: "How was it better?", good: false }]];
}

/** What ResKit heard and what it says about it. The real product makes this from the recording. */
export function feedbackFor(answer: Answer, examples: Example[], result: SpeakResult, again = false) {
  const three = partsFor(answer, examples);
  const pieces = linesFor(three.map(({ said }) => said), result, again);
  const words = pieces.map(line => count(line.map(textOf).join(" ")));
  const pace = 1.5;
  const lines: Line[] = pieces.map((line, i) => ({ at: Math.round(words.slice(0, i).reduce((sum, n) => sum + n, 0) / pace), pieces: line }));
  const seconds = Math.round(words.reduce((sum, n) => sum + n, 0) / pace);
  const text = pieces.map(line => line.map(textOf).join("")).join(" ");
  const covered = result === "Clear" ? 3 : result === "Nearly there" ? 2 : 1;
  const missing = three.at(covered);
  const ums = text.match(/\bum\b/gi)?.length ?? 0;
  const [first, , last] = three;
  return {
    lines, seconds, text,
    summary: result === "Clear" ? "You covered all three parts." : result === "Nearly there" ? "Most of it was easy to follow. One part was missing." : "It was hard to follow after the start.",
    points: three.map(({ name }, i) => ({ name, done: i < covered })),
    fix: missing && { title: `Change one thing: add “${missing.name.toLowerCase()}”`, help: missing.note ? `From your example: “${missing.note}”` : missing.hint },
    good: result === "Clear" ? `You ended with “${last.name.toLowerCase()}”, so the interviewer has the whole answer.` : result === "Nearly there" ? "You gave real facts, so your answer was easy to believe." : `You started with “${first.name.toLowerCase()}”. That is the right place to begin.`,
    length: seconds < 25 ? "Short. Aim for about 1 minute" : seconds < 36 ? "A bit short. Aim for about 1 minute" : "Good",
    extra: ums ? `“um” ${ums} times` : "None",
  };
}

/** The next sample try is always one step better. */
export const nextResult = (last?: SpeakResult): SpeakResult => (!last || last === "Needs work" ? "Nearly there" : "Clear");

/** Turns results into saved tries, for a page that opens with some practice already done. */
export const sampleTries = (results: SpeakResult[]): Recording[] => results.map((result, i) => ({ id: i + 1, result, date: i === results.length - 1 && results.length > 1 ? today : yesterday }));
