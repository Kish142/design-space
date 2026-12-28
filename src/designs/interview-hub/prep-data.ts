import type { AreaId, ClaimQuestion, ClaimStatus, GoalId, PrepAnswer, PrepArea, PrepJob } from "./prep.types";

export const areaLabels: Record<AreaId, string> = {
  knowledge: "Professional knowledge",
  problem: "Problem-solving",
  communication: "Communication",
  experience: "Explaining experience",
  judgment: "Situational judgment",
  role: "Role-specific preparation",
};
export const levelNames = ["Not started", "Starting", "Developing", "Ready"] as const;
export const claimLabels: Record<ClaimStatus, string> = { defended: "You can defend this", shaky: "Needs evidence", untested: "Not practised" };
export const goalLabels: Record<GoalId, string> = { measure: "How you know", problem: "The problem", action: "What you did", result: "What changed" };

const followUps: Record<GoalId, string> = {
  measure: "What number or record supports that? Even a rough count helps.",
  problem: "Can you say more about who was affected, and how?",
  action: "Which part did you do yourself? Take me through it step by step.",
  result: "How could someone else confirm that result?",
};
export const followUpFor = (goal: GoalId) => followUps[goal];

/** Preview check only: a clear answer has some detail, and a number where one is expected. */
export function isClear(question: ClaimQuestion, answer: string) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  return words >= 8 && (question.goal !== "measure" || /\d/.test(answer));
}

/** A claim is defended when at least three answers are clear, including how the user knows it is true. */
export function claimResult(answers: PrepAnswer[]): ClaimStatus {
  const clear = answers.filter(answer => answer.clear);
  return clear.length >= 3 && clear.some(answer => answer.goal === "measure") ? "defended" : "shaky";
}

export const minimumAnswers = 3;
export const areaLevelName = (area: PrepArea) => (area.answers < minimumAnswers && area.level > 0 ? "Too few answers" : levelNames[area.level]);

/** The weakest area among those the round tests. */
export const focusArea = (areas: PrepArea[], tests: AreaId[]) => [...areas].filter(area => tests.includes(area.id)).sort((a, b) => a.level - b.level || a.answers - b.answers)[0];

export const prepJobs: PrepJob[] = [
  {
    id: "nurse",
    role: "Senior Staff Nurse",
    place: "Riverbank Hospital",
    resume: { title: "Staff Nurse", employer: "Lakeview Medical Centre", years: "2021 to now" },
    interviewer: { name: "Asha", job: "Nurse manager", tone: "rose" },
    rounds: [
      { id: "screen", name: "Recruiter screening", state: "done", when: "Done 22 October", tests: ["communication", "experience"] },
      { id: "clinical", name: "Clinical round", state: "next", when: "In 4 days", tests: ["knowledge", "judgment", "experience"] },
      { id: "manager", name: "Nurse manager round", state: "later", when: "Date not set", tests: ["communication", "judgment", "role"] },
      { id: "hr", name: "HR discussion", state: "later", when: "Date not set", tests: ["communication", "experience"] },
    ],
    areas: [
      { id: "knowledge", checks: "Safe care, medication and infection control", level: 3, answers: 14 },
      { id: "problem", checks: "Setting priorities when several patients need you", level: 2, answers: 8 },
      { id: "communication", checks: "Clear words for patients, families and doctors", level: 3, answers: 11 },
      { id: "experience", checks: "Real cases, your part and what changed", level: 1, answers: 5 },
      { id: "judgment", checks: "When to act, when to call for help", level: 2, answers: 7 },
      { id: "role", checks: "Leading a shift and supporting junior nurses", level: 0, answers: 0 },
    ],
    claims: [
      { id: "ward", text: "Cared for up to 8 patients per shift in a busy surgical ward.", status: "defended", honest: "Cared for surgical patients on a busy ward.", questions: [
        { goal: "measure", ask: "How do you know it was up to 8 patients?", sample: "The shift rota lists my patients, and the highest number was 8." },
        { goal: "problem", ask: "What made the ward difficult to manage?", sample: "Many patients came back from surgery at the same time in the afternoon." },
        { goal: "action", ask: "How did you decide who to see first?", sample: "I checked pain, breathing and bleeding first, then planned the routine care." },
        { goal: "result", ask: "What was the effect on your patients?", sample: "Checks were done on time and families knew what would happen next." },
      ] },
      { id: "handover", text: "Reduced medication delays by 20% with a new handover checklist.", status: "shaky", honest: "Created a handover checklist to help the team give medication on time.", questions: [
        { goal: "measure", ask: "You say delays fell by 20%. How did you measure that?", sample: "Everyone on the ward could see that it was much better.", better: "We counted late doses for 4 weeks before and after. They fell from 30 to 24." },
        { goal: "problem", ask: "What was causing the delays before?", sample: "Doses due near the shift change were missed because nobody mentioned them at handover." },
        { goal: "action", ask: "What did you personally do?", sample: "I wrote the checklist, tested it on my shift and asked two colleagues to improve it." },
        { goal: "result", ask: "How did you check that the change lasted?", sample: "Our nurse manager reviewed the late doses again after two more months." },
      ] },
      { id: "training", text: "Trained 6 new nurses in infection control.", status: "untested", honest: "Helped new nurses learn infection control.", questions: [
        { goal: "measure", ask: "Who were the 6 nurses, and how was the training recorded?", sample: "They joined last year and it was in their files.", better: "All 6 joined in 2025. Each one has a signed skills form in the training file." },
        { goal: "problem", ask: "What did new nurses find hardest?", sample: "They knew the theory but forgot steps when the ward became busy." },
        { goal: "action", ask: "How did you train them?", sample: "I showed each step, watched them do it and gave feedback on the same day." },
        { goal: "result", ask: "How did you know they were ready?", sample: "Each nurse completed the full procedure three times without any reminder from me." },
      ] },
      { id: "calm", text: "Handled emergency situations calmly.", status: "untested", honest: "Supported the team during ward emergencies.", questions: [
        { goal: "measure", ask: "Which emergency shows this best, and when did it happen?", sample: "There were a few of them and I was always calm.", better: "In March 2025 a patient's oxygen level dropped suddenly on my night shift." },
        { goal: "problem", ask: "What was the risk at that moment?", sample: "The patient was struggling to breathe and the family was in the room." },
        { goal: "action", ask: "What did you do first, and who did you call?", sample: "I raised the bed, started oxygen as our protocol says and called the doctor." },
        { goal: "result", ask: "What happened next, and what did you learn?", sample: "The doctor arrived quickly and I learned to give the family one clear update." },
      ] },
    ],
    formats: [
      { id: "scenario", name: "Ward scenario", detail: "A worried relative stops you during a busy round", minutes: 10 },
      { id: "panel", name: "Panel interview", detail: "Nurse manager, senior doctor and HR", minutes: 25 },
      { id: "questions", name: "Clinical questions", detail: "Checked against official guidelines", minutes: 15 },
    ],
    stories: [
      { id: "s1", title: "The handover checklist", fits: ["Problem-solving", "Teamwork"] },
      { id: "s2", title: "A family that needed clear news", fits: ["Communication"] },
    ],
  },
  {
    id: "developer",
    role: "Senior Frontend Developer",
    place: "Northstar Labs",
    resume: { title: "Frontend Developer", employer: "Brightcart", years: "2021 to now" },
    interviewer: { name: "Daniel", job: "Engineering lead", tone: "teal" },
    rounds: [
      { id: "screen", name: "Recruiter screening", state: "done", when: "Done 20 October", tests: ["communication", "experience"] },
      { id: "technical", name: "Technical round", state: "next", when: "In 4 days", tests: ["knowledge", "problem", "experience"] },
      { id: "manager", name: "Hiring manager round", state: "later", when: "Date not set", tests: ["experience", "judgment", "role"] },
      { id: "hr", name: "HR discussion", state: "later", when: "Date not set", tests: ["communication", "experience"] },
    ],
    areas: [
      { id: "knowledge", checks: "React, TypeScript, browsers and accessibility", level: 3, answers: 22 },
      { id: "problem", checks: "Finding the cause and comparing solutions", level: 2, answers: 9 },
      { id: "communication", checks: "Explaining technical choices in simple words", level: 2, answers: 6 },
      { id: "experience", checks: "Your own part in projects, with evidence", level: 1, answers: 4 },
      { id: "judgment", checks: "Trade-offs between speed, quality and risk", level: 1, answers: 2 },
      { id: "role", checks: "System design and guiding other developers", level: 0, answers: 0 },
    ],
    claims: [
      { id: "performance", text: "Improved application performance by 35%.", status: "shaky", honest: "Improved how fast the product pages load.", questions: [
        { goal: "measure", ask: "How did you measure the 35% improvement?", sample: "The pages felt much faster and the team agreed with me.", better: "Median load time went from 4.0 to 2.6 seconds in our monitoring over 30 days." },
        { goal: "problem", ask: "What was the original performance problem?", sample: "Product pages loaded every image at full size, so phones were very slow." },
        { goal: "action", ask: "What approach did you implement?", sample: "I resized the images, loaded them only when visible and split the largest bundle." },
        { goal: "result", ask: "How did you validate the final result?", sample: "I compared real user data before and after, and watched it for a month." },
      ] },
      { id: "typescript", text: "Led the move from JavaScript to TypeScript.", status: "defended", honest: "Helped move the codebase from JavaScript to TypeScript.", questions: [
        { goal: "measure", ask: "How much of the code did you move?", sample: "We moved 180 of 210 files in five months." },
        { goal: "problem", ask: "Why was the move needed?", sample: "The same type errors kept reaching customers after each release." },
        { goal: "action", ask: "What did leading it mean day to day?", sample: "I wrote the plan, converted the shared code first and reviewed every change." },
        { goal: "result", ask: "What changed for the team?", sample: "We saw fewer type errors in production and new developers settled in faster." },
      ] },
      { id: "system", text: "Built a design system used by 4 teams.", status: "untested", honest: "Built shared components for the frontend team.", questions: [
        { goal: "measure", ask: "Which 4 teams use it, and for how much of their work?", sample: "Most of the teams use it for nearly everything.", better: "Search, cart, account and support use it. It covers 28 shared components." },
        { goal: "problem", ask: "What problem did it solve?", sample: "Each team built its own buttons and forms, so they looked and worked differently." },
        { goal: "action", ask: "Which parts did you build yourself?", sample: "I built the form components, wrote the guides and set up accessibility tests." },
        { goal: "result", ask: "How did you get teams to use it?", sample: "I moved one page with each team first, so they could see it working." },
      ] },
      { id: "worked", text: "Worked closely with product and design.", status: "untested", honest: "Took part in weekly planning with product and design.", questions: [
        { goal: "measure", ask: "Can you give one example, with a date or a number?", sample: "We worked together on many features all the time.", better: "In 2025 we planned the new checkout together over 6 weekly sessions." },
        { goal: "problem", ask: "Where did you disagree?", sample: "Design wanted a long animation that made the checkout feel slow on phones." },
        { goal: "action", ask: "How did you reach a decision?", sample: "I built two versions and we tested both with five customers." },
        { goal: "result", ask: "What was the outcome?", sample: "We chose the shorter version and support received fewer checkout questions." },
      ] },
    ],
    formats: [
      { id: "coding", name: "Coding exercise", detail: "Fix a slow product list and explain your choice", minutes: 30 },
      { id: "ai", name: "Be the boss of AI", detail: "Find the mistakes in AI-written code", minutes: 10, path: "/designs/interview-hub/boss-of-ai?variant=developer" },
      { id: "panel", name: "Panel interview", detail: "Engineering lead, designer and product manager", minutes: 30 },
      { id: "questions", name: "Technical questions", detail: "Checked against official documentation", minutes: 15 },
    ],
    stories: [
      { id: "s1", title: "Moving to TypeScript", fits: ["Leadership", "Planning"] },
      { id: "s2", title: "The slow checkout", fits: ["Problem-solving"] },
    ],
  },
];
