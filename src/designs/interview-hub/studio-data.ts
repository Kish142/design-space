import type { Level, Moment, PastSession, Setup, StudioJob } from "./studio.types";

export const levels: Level[] = ["easy", "medium", "hard"];
export const levelLabels: Record<Level, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
export const levelNotes: Record<Level, string> = { easy: "Friendly, with hints", medium: "Asks follow-up questions", hard: "Challenges every answer" };
export const lengths = [10, 20, 30, 45];
export const paceRange = [120, 160] as const;

const mean = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);
export const sessionRating = (session: PastSession) => (session.content + session.communication) / 2;
export const questionsAsked = (sessions: PastSession[]) => sessions.reduce((sum, session) => sum + session.questions, 0);
export const ratingTone = (rating: number) => (rating >= 4 ? "strong" : rating >= 3.5 ? "fair" : "weak");
export const ratingWord = (rating: number) => (rating >= 4 ? "Strong" : rating >= 3.5 ? "Good, keep going" : "Needs practice");

/** Weighted by how long each part takes. */
export function interviewRating(moments: Moment[]) {
  const weight = moments.reduce((sum, moment) => sum + moment.weight, 0);
  return weight ? moments.reduce((sum, moment) => sum + moment.rating * moment.weight, 0) / weight : 0;
}

/** Splits the chosen length across the chosen parts. Times are in seconds. */
export function schedule(moments: Moment[], minutes: number) {
  const weight = moments.reduce((sum, moment) => sum + moment.weight, 0);
  return moments.map((moment, index) => {
    const before = moments.slice(0, index).reduce((sum, item) => sum + item.weight, 0);
    return { moment, start: Math.round((before / weight) * minutes * 60), length: Math.round((moment.weight / weight) * minutes * 60) };
  });
}

const fillerPattern = /\b(um|uh|you know)\b/gi;
const hedgePattern = /\b(maybe|i guess|sort of|kind of|i think)\b/gi;
export const countFillers = (text: string) => text.match(fillerPattern)?.length ?? 0;
export const countHedges = (text: string) => text.match(hedgePattern)?.length ?? 0;
export const splitFillers = (text: string) => text.split(/(\b(?:um|uh|you know|maybe|i guess|sort of|kind of|i think)\b)/gi);

export function deliveryOf(moments: Moment[]) {
  const text = moments.map(moment => moment.sample).join(" ");
  return { pace: Math.round(mean(moments.map(moment => moment.pace))), camera: Math.round(mean(moments.map(moment => moment.camera))), fillers: countFillers(text), hedges: countHedges(text) };
}

/** Simple preview feedback for a typed answer. */
export function quickFeedback(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words < 12) return { good: "You answered the question directly.", next: "Add one real example, so the interviewer can picture it." };
  if (!/\d/.test(text)) return { good: "You gave enough detail to follow.", next: "Add a number or a clear result if you have one." };
  return { good: "Specific and easy to follow.", next: "Finish with what you learned." };
}

/** The usual interviewer for a part, if they are on the panel. Otherwise the panel takes turns. */
export function seatFor(job: StudioJob, moment: Moment, seatIds: string[]) {
  const panel = seatIds.map(id => job.seats.find(seat => seat.id === id)).filter(seat => seat !== undefined);
  const turn = job.moments.findIndex(item => item.id === moment.id);
  return panel.find(seat => seat.id === moment.seatId) ?? panel[turn % panel.length] ?? job.seats[0];
}

export const defaultSetup = (job: StudioJob): Setup => ({ role: job.role, mode: "video", level: "medium", minutes: 20, seatIds: [job.seats[1].id], momentIds: job.moments.map(moment => moment.id), tips: true, jobAd: "" });

export const studioJobs: StudioJob[] = [
  {
    id: "developer", role: "Senior Frontend Developer", place: "Northstar Labs", round: "Technical round",
    seats: [
      { id: "hr", look: "slate", name: "Nila Rao", job: "Recruiter" },
      { id: "lead", look: "plum", name: "Daniel Okoro", job: "Engineering lead" },
      { id: "peer", look: "forest", name: "Sara Lindqvist", job: "Product manager" },
    ],
    moments: [
      { id: "intro", label: "Introduction", weight: 2, seatId: "hr", question: "Tell me about yourself and the work you do now.", sample: "I'm a frontend developer at Brightcart. For five years I've built product and checkout pages, and last year I led our move to TypeScript.", rating: 4.3, pace: 138, camera: 81, good: "You covered your role, your experience and a result in two sentences.", next: "End with why this job interests you." },
      { id: "design", label: "Design process", weight: 3, seatId: "peer", question: "How did you decide what to change on the product page?", sample: "I looked at real user data first. Then I tried two ideas and, um, I think the image change was better because it was smaller and safer.", rating: 3.4, pace: 166, camera: 64, good: "You compared two options before choosing.", next: "Slow down, and say what you gave up with that choice." },
      { id: "problem", label: "Problem solving", weight: 4, seatId: "lead", question: "The product list is slow on older phones. How do you find the cause?", sample: "I'd record a performance trace on a slow phone, look for the longest task, fix that first and measure again. Last time, load time went from 4.0 to 2.6 seconds.", rating: 4.5, pace: 142, camera: 76, good: "You gave clear steps and proved the result with numbers.", next: "Mention how you would stop it from happening again." },
      { id: "questions", label: "Your questions", weight: 1, seatId: "hr", question: "What would you like to ask us?", sample: "How does the team decide what to build next, and what would success look like in my first three months?", rating: 4.1, pace: 134, camera: 79, good: "Both questions show interest in the team's work.", next: "Ask one question about something they said earlier." },
    ],
    sessions: [
      { id: "d1", date: "2 Oct", title: "Recruiter screening", level: "easy", questions: 8, content: 2.9, communication: 2.7, pace: 178, camera: 48, fillers: 9 },
      { id: "d2", date: "6 Oct", title: "Technical round", level: "easy", questions: 10, content: 3.3, communication: 2.9, pace: 172, camera: 52, fillers: 8 },
      { id: "d3", date: "11 Oct", title: "System design", level: "medium", questions: 6, content: 3.0, communication: 3.2, pace: 165, camera: 55, fillers: 7 },
      { id: "d4", date: "15 Oct", title: "Technical round", level: "medium", questions: 10, content: 3.7, communication: 3.3, pace: 158, camera: 61, fillers: 6 },
      { id: "d5", date: "20 Oct", title: "Hiring manager round", level: "medium", questions: 9, content: 3.8, communication: 3.6, pace: 155, camera: 66, fillers: 4 },
      { id: "d6", date: "26 Oct", title: "Technical round", level: "medium", questions: 4, content: 4.3, communication: 3.9, pace: 145, camera: 75, fillers: 1 },
    ],
    mcq: [
      { id: "q1", level: "easy", ask: "What should each item have when you render a list in React?", options: ["A stable key", "A unique class name", "Its own state", "A ref"], answer: 0, why: "A key tells React which item is which when the list changes.", source: "React docs, Rendering Lists" },
      { id: "q2", level: "easy", ask: "Which HTML element gives a form field its visible, accessible name?", options: ["<legend>", "<label>", "<caption>", "<title>"], answer: 1, why: "A label linked to the field is read by screen readers, and clicking it focuses the field.", source: "MDN Web Docs, <label>" },
      { id: "q3", level: "medium", ask: "Which TypeScript type accepts any value but makes you check it before use?", options: ["any", "never", "unknown", "void"], answer: 2, why: "You must narrow an unknown value first. The any type skips that check.", source: "TypeScript Handbook, More on Functions" },
      { id: "q4", level: "medium", ask: "count is 0. A click runs setCount(count + 1), then console.log(count). What is logged?", options: ["1", "undefined", "An error", "0"], answer: 3, why: "State stays fixed during one render. The new value appears in the next render.", source: "React docs, State as a Snapshot" },
      { id: "q5", level: "hard", ask: "n is 0. One click runs setN(n + 5), then setN(x => x + 1). What is n next?", options: ["1", "5", "6", "0"], answer: 2, why: "The first call sets 5. The updater function then receives 5 and returns 6.", source: "React docs, Queueing a Series of State Updates" },
      { id: "q6", level: "hard", ask: "Which method waits for every promise, even when some reject?", options: ["Promise.all", "Promise.allSettled", "Promise.race", "Promise.any"], answer: 1, why: "It resolves with the status of each promise. Promise.all rejects at the first rejection.", source: "MDN Web Docs, Promise.allSettled()" },
    ],
    coding: [
      { id: "c1", level: "easy", title: "Cart total", brief: "Return the total cost of all items. Each item has a price and a quantity. An empty cart costs 0.", fn: "cartTotal", starter: "function cartTotal(items) {\n  // Write your answer here\n}", tests: [
        { label: "Two items", args: [[{ price: 100, quantity: 2 }, { price: 50, quantity: 1 }]], expected: 250 }, { label: "Empty cart", args: [[]], expected: 0 }, { label: "Quantity of zero", args: [[{ price: 80, quantity: 0 }]], expected: 0 }] },
      { id: "c2", level: "medium", title: "First unique letter", brief: "Return the first letter that appears only once in the word. Return null if there is none.", fn: "firstUnique", starter: "function firstUnique(word) {\n  // Write your answer here\n}", tests: [
        { label: "\"level\"", args: ["level"], expected: "v" }, { label: "\"aabb\"", args: ["aabb"], expected: null }, { label: "Empty word", args: [""], expected: null }] },
      { id: "c3", level: "hard", title: "Merge meetings", brief: "Each meeting is [start, end]. Join meetings that overlap or touch, and return them in time order.", fn: "mergeMeetings", starter: "function mergeMeetings(meetings) {\n  // Write your answer here\n}", tests: [
        { label: "Overlapping", args: [[[1, 3], [2, 5], [8, 9]]], expected: [[1, 5], [8, 9]] }, { label: "Out of order", args: [[[6, 7], [1, 2]]], expected: [[1, 2], [6, 7]] }, { label: "One inside another", args: [[[1, 9], [2, 3]]], expected: [[1, 9]] }, { label: "Touching", args: [[[1, 2], [2, 4]]], expected: [[1, 4]] }] },
    ],
  },
  {
    id: "nurse", role: "Senior Staff Nurse", place: "Riverbank Hospital", round: "Clinical round",
    seats: [
      { id: "hr", look: "slate", name: "Meena Joseph", job: "HR partner" },
      { id: "lead", look: "forest", name: "Asha Menon", job: "Nurse manager" },
      { id: "peer", look: "plum", name: "Dr Karim Aziz", job: "Senior doctor" },
    ],
    moments: [
      { id: "intro", label: "Introduction", weight: 2, seatId: "hr", question: "Tell me about yourself and your current ward.", sample: "I'm a staff nurse on a busy surgical ward. For four years I've cared for patients before and after surgery, and I train our new nurses.", rating: 4.4, pace: 132, camera: 78, good: "You described your ward, your experience and your extra duty clearly.", next: "End with why you want a senior role." },
      { id: "care", label: "Care process", weight: 3, seatId: "peer", question: "How do you make sure nothing is missed at handover?", sample: "I use the same order every time. I say the situation, the background, what I see and, um, maybe what I need next from the team.", rating: 3.6, pace: 164, camera: 66, good: "You use a clear structure every time.", next: "Give one real example where it prevented a problem." },
      { id: "problem", label: "Problem solving", weight: 4, seatId: "lead", question: "Two patients need you at the same time. What do you do?", sample: "I check who is in more danger first. I stay with the patient who has trouble breathing, call for help and ask a colleague to see the other patient within 2 minutes.", rating: 4.5, pace: 139, camera: 74, good: "You put safety first and asked for help early.", next: "Say how you would update both families." },
      { id: "questions", label: "Your questions", weight: 1, seatId: "hr", question: "What would you like to ask us?", sample: "How are new senior nurses supported in the first month, and how is staffing planned at night?", rating: 4.0, pace: 130, camera: 80, good: "Both questions are practical and show you know the work.", next: "Ask one question about the ward's goals." },
    ],
    sessions: [
      { id: "n1", date: "4 Oct", title: "Recruiter screening", level: "easy", questions: 8, content: 3.2, communication: 3.0, pace: 170, camera: 50, fillers: 12 },
      { id: "n2", date: "9 Oct", title: "Clinical round", level: "easy", questions: 9, content: 3.6, communication: 3.1, pace: 168, camera: 56, fillers: 10 },
      { id: "n3", date: "14 Oct", title: "Clinical round", level: "medium", questions: 9, content: 3.5, communication: 3.5, pace: 160, camera: 60, fillers: 8 },
      { id: "n4", date: "19 Oct", title: "Nurse manager round", level: "medium", questions: 7, content: 3.9, communication: 3.7, pace: 151, camera: 69, fillers: 6 },
      { id: "n5", date: "25 Oct", title: "Clinical round", level: "medium", questions: 4, content: 4.3, communication: 4.1, pace: 141, camera: 75, fillers: 1 },
    ],
    mcq: [
      { id: "n1", level: "easy", ask: "Which of these is one of the WHO 5 moments for hand hygiene?", options: ["Before lunch", "Before touching a patient", "After reading a chart", "Before a phone call"], answer: 1, why: "Cleaning your hands before touching a patient protects them from germs on your hands.", source: "WHO, My 5 Moments for Hand Hygiene" },
      { id: "n2", level: "easy", ask: "In SBAR, what does the S stand for?", options: ["Symptoms", "Safety", "Situation", "Summary"], answer: 2, why: "Start with the situation, so the listener knows straight away why you are calling.", source: "IHI, SBAR Tool" },
      { id: "n3", level: "medium", ask: "How long should cleaning your hands with alcohol handrub take?", options: ["5 to 10 seconds", "20 to 30 seconds", "60 to 90 seconds", "2 minutes"], answer: 1, why: "Handrub takes 20 to 30 seconds. Washing with soap and water takes 40 to 60 seconds.", source: "WHO, How to Handrub" },
      { id: "n4", level: "medium", ask: "In SBAR, where do you say what you need the doctor to do?", options: ["Background", "Assessment", "Situation", "Recommendation"], answer: 3, why: "The recommendation is your clear request, for example, to review the patient now.", source: "IHI, SBAR Tool" },
      { id: "n5", level: "hard", ask: "You touched only the patient's bed rail, not the patient. Do you clean your hands?", options: ["Yes, after touching the surroundings", "No, there was no patient contact", "Only if the rail looks dirty", "Only before the next patient"], answer: 0, why: "Touching the patient's surroundings is the fifth moment, even without touching the patient.", source: "WHO, My 5 Moments for Hand Hygiene" },
      { id: "n6", level: "hard", ask: "You helped a patient sit up. Next you will clean their wound. What comes first?", options: ["Put gloves on directly", "Clean your hands again", "Open the dressing pack", "Nothing, your hands were clean"], answer: 1, why: "Clean your hands just before any clean or aseptic procedure, even with the same patient.", source: "WHO, My 5 Moments for Hand Hygiene" },
    ],
    coding: [],
  },
];
