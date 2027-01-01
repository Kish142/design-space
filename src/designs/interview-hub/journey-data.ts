import type { JourneyJob, Person, Round } from "./journey.types";
import type { Manner, Setting, StudioJob } from "./studio.types";
import { prepJobs } from "./prep-data";

export const todayIso = "2026-10-29";
export const daysUntil = (date: string) => (date ? Math.round((Date.parse(date) - Date.parse(todayIso)) / 86_400_000) : undefined);
export const shortDate = (date: string) => (date ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "No date");
export const whenText = (round: Round) => {
  if (round.done) return "Done";
  const days = daysUntil(round.date);
  if (days === undefined) return "Date not set";
  return days < 0 ? "Date passed" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
};
export const nextRound = (rounds: Round[]) => rounds.find(round => !round.done);

export const manners: { id: Manner; label: string; note: string }[] = [
  { id: "friendly", label: "Friendly", note: "Encourages you and gives you time" },
  { id: "neutral", label: "Neutral", note: "Polite and to the point" },
  { id: "tough", label: "Tough", note: "Doubts claims and asks for proof" },
  { id: "quiet", label: "Quiet", note: "Says little and lets silence sit" },
];
export const settings: { id: Setting; label: string; note: string }[] = [
  { id: "call", label: "Video call", note: "Faces on screen" },
  { id: "room", label: "Meeting room", note: "Across a table" },
  { id: "phone", label: "Phone call", note: "Voice only" },
];

/** Everyone who can interview for a job: the usual three, then three more. */
export function peopleFor(job: StudioJob, extra: Person[]): Person[] {
  return [...job.seats.map(seat => ({ ...seat, asks: job.moments.find(moment => moment.seatId === seat.id)?.question ?? "" })), ...extra];
}
export const areasFor = (jobId: string) => (prepJobs.find(job => job.id === jobId) ?? prepJobs[0]).areas;
export const claimsFor = (jobId: string) => (prepJobs.find(job => job.id === jobId) ?? prepJobs[0]).claims;

export const journeyJobs: JourneyJob[] = [
  {
    id: "developer",
    rounds: [
      { id: "screen", name: "Recruiter screening", date: "2026-10-22", seatId: "hr", done: true, tests: ["communication", "experience"] },
      { id: "tech", name: "Technical round", date: "2026-11-02", seatId: "lead", done: false, tests: ["knowledge", "problem", "experience"] },
      { id: "manager", name: "Hiring manager round", date: "2026-11-09", seatId: "peer", done: false, tests: ["communication", "judgment", "role"] },
      { id: "hr", name: "HR discussion", date: "", seatId: "hr", done: false, tests: ["communication", "experience"] },
    ],
    extraPeople: [
      { id: "senior", look: "sand", name: "Tom Becker", job: "Senior developer", asks: "Walk me through code you would write differently today." },
      { id: "design", look: "brick", name: "Ife Balogun", job: "Designer", asks: "When did you push back on a design, and why?" },
      { id: "director", look: "navy", name: "Helen Sato", job: "Director", asks: "What would you change in your first three months?" },
    ],
    followUps: {
      intro: { ask: "Which part of the TypeScript move did you do yourself?", sample: "I wrote the plan, moved the checkout pages first and reviewed the other changes. It took eleven weeks." },
      design: { ask: "What did the user data actually show?", sample: "Most people left before the main image loaded on slow connections. That is why I started with the image." },
      problem: { ask: "How do you know the fix caused the improvement?", sample: "I changed one thing at a time and measured the same page on the same phone before and after." },
    },
    scenarios: [
      { id: "bug", title: "Checkout breaks at 5 pm", setting: "It is Friday. Payments started failing after today's release.", measures: ["Customer impact", "Team trust", "Clear thinking"], steps: [
        { who: "Support lead", says: "Customers can't pay. What are you doing right now?", choices: [
          { text: "Roll back today's release, then look for the cause.", result: "Payments work again in six minutes.", scores: [3, 2, 3] },
          { text: "Start debugging in the live system.", result: "Twenty minutes pass and orders are still failing.", scores: [0, 1, 1] },
          { text: "Wait for the developer who wrote it.", result: "Nobody answers for half an hour.", scores: [0, 0, 0] },
        ] },
        { who: "Product manager", says: "The feature was promised for today. Can you just patch it?", choices: [
          { text: "Explain the risk and offer Monday morning with a test.", result: "They agree and tell the customer.", scores: [2, 3, 3] },
          { text: "Say yes and patch it without a review.", result: "A second error appears at 7 pm.", scores: [0, 1, 0] },
        ] },
        { who: "Engineering lead", says: "What do we tell the team on Monday?", choices: [
          { text: "Share a blameless summary and add a payment test.", result: "The team adopts the new check.", scores: [2, 3, 3] },
          { text: "Point out who merged the change.", result: "The team goes quiet.", scores: [1, 0, 0] },
        ] },
      ] },
      { id: "review", title: "A tense code review", setting: "A teammate is upset about your comments.", measures: ["Code quality", "Team trust", "Clear thinking"], steps: [
        { who: "Teammate", says: "You left twelve comments. Do you think I can't code?", choices: [
          { text: "Offer a short call and start with what works well.", result: "They calm down and agree to talk.", scores: [2, 3, 3] },
          { text: "Reply that the comments speak for themselves.", result: "The thread turns into an argument.", scores: [1, 0, 1] },
        ] },
        { who: "Teammate", says: "Which of these actually block the release?", choices: [
          { text: "Mark two as blocking and the rest as suggestions.", result: "Both are fixed today.", scores: [3, 3, 3] },
          { text: "Say all twelve must be fixed.", result: "The release slips by two days.", scores: [2, 0, 1] },
        ] },
      ] },
    ],
    stories: [
      { id: "ts", title: "Moving a codebase to TypeScript", situation: "Bugs from wrong data types reached customers.", task: "Move the product pages without stopping releases.", action: "Planned it in slices, moved checkout first and reviewed changes.", result: "Finished in eleven weeks with no release delayed.", answers: ["Tell me about a project you led", "How do you handle technical debt?"] },
      { id: "speed", title: "Faster product list on old phones", situation: "The list took 4.0 seconds to show on low-cost phones.", task: "Find the cause and fix it.", action: "Recorded a trace, fixed the longest task and measured again.", result: "Load time went from 4.0 to 2.6 seconds.", answers: ["Describe a hard problem you solved"] },
    ],
    storyQuestions: ["Tell me about a project you led", "Describe a hard problem you solved", "How do you handle technical debt?", "Tell me about a disagreement at work", "Describe a mistake you made"],
    jobAd: "We need a senior frontend developer with React and TypeScript. You will improve performance, care about accessibility, mentor junior developers and work closely with design.",
    requirements: [
      { skill: "React and TypeScript", words: ["react", "typescript"], storyId: "ts", question: "How did you plan the move to TypeScript?" },
      { skill: "Performance", words: ["performance", "speed"], storyId: "speed", question: "How did you measure the speed gain?" },
      { skill: "Accessibility", words: ["accessib"], question: "How do you check a page works with a screen reader?" },
      { skill: "Mentoring", words: ["mentor"], question: "Tell me how you helped a junior developer grow." },
      { skill: "Working with design", words: ["design"], claimId: "worked", question: "When did you push back on a design?" },
    ],
  },
  {
    id: "nurse",
    rounds: [
      { id: "screen", name: "Recruiter screening", date: "2026-10-22", seatId: "hr", done: true, tests: ["communication", "experience"] },
      { id: "clinical", name: "Clinical round", date: "2026-11-02", seatId: "lead", done: false, tests: ["knowledge", "judgment", "experience"] },
      { id: "manager", name: "Nurse manager round", date: "", seatId: "lead", done: false, tests: ["communication", "judgment", "role"] },
      { id: "hr", name: "HR discussion", date: "", seatId: "hr", done: false, tests: ["communication", "experience"] },
    ],
    extraPeople: [
      { id: "senior", look: "sand", name: "Peter Walsh", job: "Ward sister or charge nurse", asks: "How do you support a new nurse on a busy shift?" },
      { id: "patient", look: "brick", name: "Ritu Sharma", job: "Patient representative", asks: "How do you explain a delay to a worried family?" },
      { id: "director", look: "navy", name: "Joan Ellis", job: "Director of nursing", asks: "What would you improve on your ward first?" },
    ],
    followUps: {
      intro: { ask: "What exactly do you do when you train a new nurse?", sample: "I pair with them for the first week, watch their handover and give one piece of feedback each day." },
      care: { ask: "Give me one time the structure caught a problem.", sample: "At one handover I noticed an allergy was missing from the chart, so we checked before the next dose." },
      problem: { ask: "Who did you call, and what did you say?", sample: "I called the doctor on duty, gave the situation and observations, and asked them to review the patient now." },
    },
    scenarios: [
      { id: "two", title: "Two patients at once", setting: "Night shift. One patient is short of breath, another is asking for pain relief.", measures: ["Patient safety", "Trust", "Clear communication"], steps: [
        { who: "Healthcare assistant", says: "Bed 4 is struggling to breathe and bed 9 wants pain relief. Which first?", choices: [
          { text: "Go to bed 4, call for help and ask a colleague to see bed 9.", result: "Both patients are seen within two minutes.", scores: [3, 2, 3] },
          { text: "Give bed 9 the pain relief quickly, then go to bed 4.", result: "Bed 4 gets worse while waiting.", scores: [0, 1, 1] },
        ] },
        { who: "Doctor on the phone", says: "I'm busy. What exactly is wrong?", choices: [
          { text: "Use SBAR and ask them to review now.", result: "The doctor comes straight away.", scores: [3, 3, 3] },
          { text: "Say the patient looks unwell and ask them to come when free.", result: "The review is delayed.", scores: [0, 1, 0] },
        ] },
        { who: "Relative", says: "Why was my father left waiting for his tablets?", choices: [
          { text: "Acknowledge the wait, explain the emergency without details and give a time.", result: "They understand and thank you.", scores: [2, 3, 3] },
          { text: "Say you can't discuss it.", result: "They ask to make a complaint.", scores: [1, 0, 0] },
        ] },
      ] },
    ],
    stories: [
      { id: "allergy", title: "A missing allergy at handover", situation: "A chart did not show a patient's allergy.", task: "Make sure the next dose was safe.", action: "Stopped, checked with the patient and pharmacy, and updated the chart.", result: "The dose was changed before it was given.", answers: ["Tell me about a time you prevented harm"] },
      { id: "train", title: "Settling in new nurses", situation: "New nurses felt unsure in their first week.", task: "Help them become confident safely.", action: "Paired with each one and gave daily feedback.", result: "They led their own handover by week two.", answers: ["How do you support junior staff?"] },
    ],
    storyQuestions: ["Tell me about a time you prevented harm", "How do you support junior staff?", "Describe a difficult family conversation", "Tell me about a mistake you made", "When did you challenge a colleague?"],
    jobAd: "Senior staff nurse for a surgical ward. You will lead shifts, manage priorities, communicate with patients and families, follow infection control and support junior nurses.",
    requirements: [
      { skill: "Surgical ward care", words: ["surgical"], claimId: "ward", question: "How many patients do you care for each shift?" },
      { skill: "Priorities under pressure", words: ["priorit"], storyId: "allergy", question: "Two patients need you. What do you do?" },
      { skill: "Talking with families", words: ["famil"], question: "How do you explain a delay to a family?" },
      { skill: "Infection control", words: ["infection"], claimId: "training", question: "When do you clean your hands?" },
      { skill: "Leading a shift", words: ["lead"], question: "Tell me about a shift you led." },
      { skill: "Supporting junior nurses", words: ["junior"], storyId: "train", question: "How do you support junior staff?" },
    ],
  },
];
