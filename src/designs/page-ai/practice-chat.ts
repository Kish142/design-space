import type { HomeActions } from "../practice-hub/components/home-context";
import { dayName, lower, today } from "../practice-hub/data/dates";
import type { HomeState } from "../practice-hub/data/home-state";
import { currentJob, isJob, jobState } from "../practice-hub/data/jobs";
import { planFor, roundChecks } from "../practice-hub/data/plan";
import type { StepKind } from "../practice-hub/data/plan";
import { minutesOn, moveDays, nextCards, openItems } from "../practice-hub/data/schedule";
import type { PlanState } from "../practice-hub/data/schedule";
import { madeFor, nextText, partsDone, skillsFor, skillToWorkOn } from "../practice-hub/data/skills";
import { skillLibrary } from "../practice-hub/data/topic-library";
import { levelOf, levels } from "../practice-hub/data/topic-sets";
import type { PlanAssistantApi } from "../practice-hub/pages/MyPlanPage";
import type { SkillsAssistantApi } from "../practice-hub/pages/SkillsPage";
import { plural } from "./job-chat";
import { preview } from "./page-chat";
import type { ChatTopic, Row } from "./page-chat";

/** A step as "kind:name", so a press can open it. */
const stepRow = ({ kind, name, why, minutes }: { kind: StepKind; name: string; why: string; minutes: number }): Row => ({ id: `${kind}:${name}`, label: name, note: `${why}, ${minutes} min` });
export const stepOf = (id: string) => ({ kind: id.slice(0, id.indexOf(":")) as StepKind, name: id.slice(id.indexOf(":") + 1) });

/** Topics that went wrong in a check, as "skill:topic". */
const wrongTopics = (state: HomeState): Row[] => skillsFor(state).flatMap(skill => Object.entries(state.wheel.results[skill]).filter(([, result]) => result === "weak")
  .map(([topic]) => ({ id: `${skill}:${topic}`, label: skillLibrary[skill].topics[Number(topic)].name, note: `${skill}, wrong in your last check` })));
const wrongReply = (rows: Row[]) => rows.length ? { text: `${plural(rows.length, "topic", "topics")} went wrong in your checks.${rows.length > 3 ? " Start with these:" : ""}`, rows: rows.slice(0, 3) } : { text: "Nothing right now. No topic went wrong in your checks." };

/* ---------- Home ---------- */
export function homeTopic({ state }: Pick<HomeActions, "state">, plan?: PlanState): ChatTopic {
  const job = currentJob(state);
  const time = job.date ? jobState(job) : undefined;
  const steps = plan ? nextCards(plan) : planFor(state).filter(({ done }) => !done);
  const wrong = wrongTopics(state);
  const checks = roundChecks(state);
  return {
    title: isJob(state) ? `${job.round || job.role}, ${job.company}` : "All your profiles", noun: "practice", heading: "What should we practise?", reading: "Reading your practice",
    suggestions: [
      { question: "What should I practise first?", note: time === "today" ? "Your interview is today" : time === "after" ? "After your interview" : plural(steps.length, "step left", "steps left") },
      { question: "What do I still get wrong?", note: wrong.length ? plural(wrong.length, "topic", "topics") : "From your checks" },
      { question: "Am I ready?", note: `${checks.filter(({ ready }) => ready).length} of ${checks.length} done` },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/wrong|fix|mistake/.test(q)) return wrongReply(wrong);
      if (/ready/.test(q)) return time === "after" ? { text: `Your ${lower(job.round)} is over. Write down what they asked, and your next plan starts with it.` }
        : { text: checks.every(({ ready }) => ready) ? "Yes. You finished everything on this list:" : time === "today" ? "Your interview is today, so don't start anything new. This is where you are:" : `Not yet. This is where you are for ${madeFor(state)}:`, points: checks.map(({ name, note }) => `${name}: ${lower(note)}`) };
      if (/practi|first|next|start/.test(q)) {
        if (time === "today") return { text: "Nothing new today. Say one answer out loud to warm up your voice, and look at what you already know." };
        if (time === "after" && !state.after.includes("notes")) return { text: "Write down what they asked you first, while you still remember it. Your next steps follow from that." };
        return steps.length ? { text: "Start with the first one:", rows: steps.slice(0, 3).map(stepRow) } : { text: "You finished every step." };
      }
      return preview;
    },
  };
}

/* ---------- Practice plan ---------- */
export const freeDayTitle = "Today is free";

/** Moves every step of today to the next day that still helps and has time. Steps without such a day stay. */
export function freeToday(draft: PlanState) {
  for (const item of openItems(draft).filter(({ day }) => day === today)) {
    const days = moveDays(draft, item).filter(day => day > today);
    const day = days.find(day => minutesOn(draft.items, day) + item.minutes <= draft.answers.pace) ?? days[0];
    if (day) Object.assign(item, { day, moved: true });
  }
}
export const stepsToday = (state: PlanState) => openItems(state).filter(({ day }) => day === today);

export function planTopic({ state }: PlanAssistantApi): ChatTopic {
  const open = openItems(state);
  const now = stepsToday(state);
  const later = open.filter(({ day }) => day > today);
  const [first] = open;
  return {
    title: plural(open.length, "step left", "steps left"), noun: "plan", heading: "What should we change?", reading: "Reading your plan",
    suggestions: [
      { question: "I can't practise today", note: now.length ? `${plural(now.length, "step", "steps")}, ${minutesOn(open, today)} min` : "Nothing is planned today" },
      ...(first ? [{ question: "Why is this step first?", note: first.name }] : []),
      { question: "What comes after today?", note: plural(later.length, "step", "steps") },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/can't|cannot|busy|move/.test(q)) {
        if (!now.length) return { text: "You have no steps today, so your plan can stay as it is." };
        const draft = structuredClone(state);
        freeToday(draft);
        const stuck = stepsToday(draft);
        if (stuck.length === now.length) return { text: "These steps only help before your interview, so there is no later day for them. You can skip them today." };
        const moved = now.filter(({ id }) => !stuck.some(item => item.id === id)).map(({ id }) => draft.items.find(item => item.id === id)!);
        return { text: stuck.length ? `I can move ${moved.length} of ${now.length} steps. The rest only help today.` : "I can move today's steps to days that still fit:", move: { before: `Today: ${now.map(({ name }) => name).join(", ")}`, after: moved.map(({ name, day }) => `${dayName(day)}: ${name}`) } };
      }
      if (/why/.test(q)) return first ? { text: `"${first.name}" comes first. ${first.why}.${first.latest ? ` It helps until ${lower(dayName(first.latest)).replace(/^(mon|tues|wednes|thurs|fri|satur|sun)/, name => name[0].toUpperCase() + name.slice(1))}, the day before your interview.` : ""}` } : { text: "You finished every step in your plan." };
      if (/after|next|later|tomorrow/.test(q)) return later.length ? { text: later.length > 4 ? "These come next:" : "This is the rest of your plan:", points: later.slice(0, 4).map(({ name, day }) => `${dayName(day)}: ${name}`) } : { text: "Nothing. Today's steps are the last ones in your plan." };
      return preview;
    },
  };
}

/* ---------- Skills ---------- */
export function skillsTopic({ home: { state }, examples }: SkillsAssistantApi): ChatTopic {
  const names = skillsFor(state);
  const first = skillToWorkOn(state);
  const order = [first, ...names.filter(name => name !== first && levelOf(state, name) < 3)];
  const wrong = wrongTopics(state);
  const open = examples.flatMap((example, i) => (partsDone(example) < 3 ? [{ id: String(i), label: example.name, note: partsDone(example) ? `${partsDone(example)} of 3 parts` : "Not started" }] : []));
  return {
    title: `${names.length} skills for ${madeFor(state)}`, noun: "skills", heading: "What should we work on?", reading: "Reading your skills",
    suggestions: [
      { question: "Which skill should I work on now?", note: `For ${madeFor(state)}` },
      { question: "What do I still get wrong?", note: wrong.length ? plural(wrong.length, "topic", "topics") : "From your checks" },
      { question: "Which examples should I finish?", note: `${examples.length - open.length} of ${examples.length} ready` },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/wrong|mistake/.test(q)) return wrongReply(wrong);
      if (/example/.test(q)) return open.length ? { text: "Interviewers ask for real examples. These are not finished:", rows: open } : { text: "All your examples are ready to use." };
      if (/skill|work on|first/.test(q)) return currentJob(state).date === today ? { text: `Nothing new today. Only look at ${first}, because you know it best.`, rows: [{ id: first, label: first, note: levels[levelOf(state, first)] }] }
        : { text: `Work on ${first} first.`, rows: order.slice(0, 3).map(name => ({ id: name, label: name, note: `${levels[levelOf(state, name)]}. ${nextText(state, name)}` })) };
      return preview;
    },
  };
}
