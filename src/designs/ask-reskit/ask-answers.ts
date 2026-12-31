import type { JobApplication } from "../job-applications/application.types";
import type { ResponseBlock } from "../ask-ai/ask-data";

/* Sample answers for the Ask ResKit prototype. A real model replaces `resolveAnswer`; the shapes are what the screen renders. */
export type SourceId = "profile" | "resumes" | "applications" | "practice" | "mail";
export type UsedItem = { source: SourceId | "memory" | "file"; label: string };
export type WebSource = { title: string; site: string };
export type JobRef = { id: string; title: string; company: string };
export type AnswerKind = "general" | "fit" | "which-resume" | "review" | "rewrite" | "which-job" | "tailor" | "prepare" | "mistake" | "scam" | "memory" | "career" | "compare" | "follow-up" | "web" | "off" | "error";
export type Answer = { kind: AnswerKind; job?: JobRef; resume?: string; used: UsedItem[]; web?: WebSource[]; memoryId?: string; off?: SourceId; about?: "fit" | "tailor"; instructions?: string[]; next?: string[]; days?: number };
export type MemoryItem = { id: string; text: string; from: string };
export type AskKnowledge = { sources: Record<SourceId, boolean>; memoryOn: boolean; memory: MemoryItem[]; profile: string };

export const modulePaths = { resume: "/designs/resume-studio/builder", practice: "/designs/interview-hub/overview", applications: "/designs/job-applications/overview" };
export const resumes = ["Frontend Resume", "Full Stack Resume"] as const;
export const careerProfiles = ["Senior Frontend Developer", "Full Stack Developer"] as const;
export const profileSummary = { name: "Alex Morgan", headline: "Senior Frontend Developer", facts: ["5 years of experience", "React, TypeScript, Accessibility", "Looking for: Lead Frontend roles"] };
export const sourceInfo: Record<SourceId, { label: string; note: string }> = {
  profile: { label: "Full profile", note: "Work history, projects, all skills" },
  resumes: { label: "Resumes", note: "Saved and tailored versions" },
  applications: { label: "Jobs and applications", note: "Job descriptions, status, notes" },
  practice: { label: "Practice results", note: "Scores and weak topics" },
  mail: { label: "Mail and calendar", note: "Asks for permission first" },
};

const key = "reskit:ask-ai:knowledge-v1";
export const initialKnowledge: AskKnowledge = {
  sources: { profile: true, resumes: true, applications: true, practice: true, mail: false },
  memoryOn: true,
  memory: [{ id: "m1", text: "Prefers short answers with examples", from: "Frontend learning roadmap" }, { id: "m2", text: "Gets nervous in HR rounds", from: "Interview practice plan" }],
  profile: careerProfiles[0],
};
export function readKnowledge(): AskKnowledge {
  try { const raw = localStorage.getItem(key); if (raw) return { ...initialKnowledge, ...JSON.parse(raw) as AskKnowledge }; } catch { /* use sample data */ }
  return initialKnowledge;
}
export function saveKnowledge(k: AskKnowledge) { try { localStorage.setItem(key, JSON.stringify(k)); } catch { /* session-only prototype */ } }

const day = 86400000;
export const daysSince = (date: string) => Math.max(0, Math.round((Date.now() - new Date(date).getTime()) / day));
export const jobRef = (j: JobApplication): JobRef => ({ id: j.id, title: j.title, company: j.company });

/* ---------- Home suggestions: simple rules over existing data, no AI call ---------- */
export type Suggestion = { id: string; tone: "gold" | "blue" | "teal" | "green" | "violet"; reason: string; question: string; /** Shorter wording: what to do, about what, where it stands, and as a button. */ title: string; about: string; state: string; action: string; short: string; /** What the answer will give, in one sentence. */ detail: string; /** The job, when there is one. */ role?: string };
export function suggestions(jobs: JobApplication[]): Suggestion[] {
  if (!jobs.length) return [
    { id: "s1", tone: "green", reason: "Start here", question: "What can you help me with?", title: "See what I can help with", about: "A quick tour", state: "Start here", action: "Show me", short: "What can you help with?", detail: "See what I can do, from resume checks to interview topics." },
    { id: "s2", tone: "blue", reason: "Improve your resume", question: "Review my resume", title: "Get your resume reviewed", about: "Your main resume", state: "Resume", action: "Review", short: "Review my resume", detail: "Get the three fixes that would help your resume most." },
    { id: "s3", tone: "teal", reason: "Find a direction", question: "What should I do next in my career?", title: "Plan your next career step", about: "Two quick questions", state: "Career", action: "Plan", short: "Plan my next step", detail: "See which roles fit you and what you'd need to learn." },
    { id: "s4", tone: "gold", reason: "Stay safe", question: "Is this job message a scam?", title: "Check a job message", about: "Before you reply or pay", state: "Safety", action: "Check", short: "Check a job message", detail: "Paste a message you received and I'll look for warning signs." },
  ];
  const out: Suggestion[] = [];
  const interview = jobs.find(j => j.status === "interviewing");
  const offers = jobs.filter(j => j.status === "offer");
  const quiet = jobs.find(j => j.status === "applied" && daysSince(j.appliedDate) >= 10);
  if (interview) out.push({ id: "interview", tone: "gold", reason: `Interviewing at ${interview.company}`, question: `What should I prepare for my ${interview.company} interview?`, title: "Prepare for your interview", about: interview.company, state: "Interviewing", action: "Prepare", short: "Prepare for interview", role: interview.title, detail: "See which topics to study first, based on the job and your practice scores." });
  if (offers.length > 1) out.push({ id: "offers", tone: "green", reason: `${offers.length} offers waiting`, question: `Compare my offers from ${offers[0].company} and ${offers[1].company}`, title: "Compare your offers", about: `${offers[0].company}, ${offers[1].company}`, state: `${offers.length} offers`, action: "Compare", short: `Compare ${offers.length} offers`, detail: "See which one suits you better and what to check before you accept." });
  out.push({ id: "practice", tone: "blue", reason: "45% in accessibility practice", question: "Explain the accessibility question I got wrong", title: "Review your wrong answer", about: "Accessibility practice", state: "45% score", action: "Review", short: "Review wrong answer", detail: "See what went wrong, a better answer and the reason behind it." });
  if (quiet) out.push({ id: "quiet", tone: "teal", reason: `No update for ${daysSince(quiet.appliedDate)} days`, question: `Should I follow up with ${quiet.company}?`, title: "Follow up or wait?", about: quiet.company, state: `${daysSince(quiet.appliedDate)} days, no reply`, action: "Follow up", short: "Follow up or wait?", role: quiet.title, detail: "Find out if it's time to write, and get a polite message you can send." });
  return out.slice(0, 4);
}

/* ---------- Answers ---------- */
type Env = { jobs: JobApplication[]; knowledge: AskKnowledge; earlier: string; lastKind?: AnswerKind };
const P = (text: string): ResponseBlock => ({ kind: "paragraph", text });
export type Resolved = { answer: Answer; blocks?: ResponseBlock[]; remember?: string };

export function resolveAnswer(prompt: string, env: Env): Resolved {
  const q = prompt.toLowerCase();
  const { knowledge: k } = env;
  const find = (text: string) => env.jobs.filter(j => text.toLowerCase().includes(j.company.toLowerCase()));
  const named = find(prompt);
  const job = named[0] ?? find(env.earlier).at(-1);
  const resume = /full.?stack/.test(q) ? resumes[1] : /frontend resume/.test(q) ? resumes[0] : undefined;
  const jobUsed = (j?: JobApplication): UsedItem[] => j ? [{ source: "applications", label: `${j.company} job` }] : [];
  const needs = (id: SourceId, make: () => Resolved): Resolved => k.sources[id] ? make() : { answer: { kind: "off", off: id, used: [] }, blocks: [P(`${sourceInfo[id].label} is turned off, so I can't use it here.`)] };
  const allowed = (items: UsedItem[]) => items.filter(u => u.source === "memory" ? k.memoryOn : u.source === "file" || k.sources[u.source]);

  if (/connection drops/.test(q)) return { answer: { kind: "error", used: [] }, blocks: [P("Something went wrong.")] };
  if (/scam|is this (job|message) real/.test(q) && !/@|₹|\brs\b|selected|https?:/.test(q)) return { answer: { kind: "general", used: [] }, blocks: [P("I can check it for you. Paste the full message here, or attach a screenshot. Include the sender's email or phone number if you have it."), P("Until then, don't pay anything or share your Aadhaar, PAN or bank details.")] };
  if (/scam|registration fee|you are selected|you have been selected|pay (₹|rs)/.test(q)) return { answer: { kind: "scam", used: [], web: [{ title: "Company careers page", site: "careers.example.com" }, { title: "Reports of similar messages", site: "reports.example.org" }], next: ["How do I report this message?", "Write a polite reply that asks for proof"] }, blocks: [P("High risk. Don't pay or share documents yet.")] };
  if (/can'?t relocate|cannot relocate|remember that|keep answers|i prefer/.test(q) && k.memoryOn) {
    const relocate = /relocate/.test(q);
    const text = relocate ? (/chennai/.test(q) ? "Can't relocate: only Chennai or remote jobs" : "Can't relocate") : prompt.replace(/^(please )?remember that /i, "").replace(/^./, c => c.toUpperCase());
    return { answer: { kind: "memory", used: [], next: relocate ? ["Which of my applications are in Chennai or remote?", "What should I say if a recruiter asks me to move?"] : [] }, remember: text, blocks: [P(relocate ? "Got it. I'll put jobs you can do without moving first, and I'll point out when a job needs relocation." : "Got it. I'll keep that in mind from now on.")] };
  }
  if (resume && (env.lastKind === "review" || env.lastKind === "which-resume" || /review|good|ready|weak|use my/.test(q))) return needs("resumes", () => ({ answer: { kind: "review", resume, job: job && jobRef(job), used: allowed([{ source: "resumes", label: resume }, ...jobUsed(job)]), next: ["Make my first bullet stronger", job ? `Customize this resume for ${job.company}` : "Customize my resume for a job"] }, blocks: [P(`Here are the three fixes that would help ${resume} most.`)] }));
  if (/customi[sz]e|tailor|cover letter/.test(q)) return needs("applications", () => {
    if (!job) return { answer: { kind: "which-job", about: "tailor", used: [] }, blocks: [P("Which job should I set this up for?")] };
    const instructions = [/one page/.test(q) && "Keep it to one page", /payment/.test(q) && "Focus on payments work", /performance/.test(q) && "Focus on performance work", /cover letter/.test(q) && "Include a cover letter"].filter((x): x is string => !!x);
    return { answer: { kind: "tailor", job: jobRef(job), instructions, used: allowed(jobUsed(job)) }, blocks: [P(`I'll set this up in Resume Studio for ${job.title} at ${job.company}.`)] };
  });
  if (/good fit|right fit|am i (a )?fit|skill gap|missing for/.test(q)) return needs("applications", () => {
    if (!job) return { answer: { kind: "which-job", about: "fit", used: [] }, blocks: [P("Which job do you mean?")] };
    return { answer: { kind: "fit", job: jobRef(job), used: allowed([...jobUsed(job), { source: "profile", label: "Full profile" }, { source: "resumes", label: "Frontend Resume" }]), next: [`What should I prepare for ${job.company}?`, `Customize my resume for ${job.company}`] }, blocks: [P(`Good fit for ${job.title} at ${job.company}. You meet 3 of 5 key requirements.`)] };
  });
  if (/compare.*(offer|job)|which.*(offer|job|application)/.test(q)) return needs("applications", () => {
    const local = k.memoryOn && k.memory.some(m => /relocate/i.test(m.text));
    return { answer: { kind: "compare", used: allowed([{ source: "applications", label: /offer/.test(q) ? "2 offers" : `${env.jobs.length} applications` }, { source: "profile", label: "Full profile" }, ...(local ? [{ source: "memory" as const, label: "Can't relocate" }] : [])]), next: /offer/.test(q) ? ["Help me ask for time to decide", "What should I check before accepting?"] : env.jobs.some(j => j.status === "interviewing") ? ["Should I follow up on any of these?"] : [] }, blocks: [P("Here's how they compare for you.")] };
  });
  if (/follow up|follow-up/.test(q)) return needs("applications", () => ({ answer: { kind: "follow-up", job: job && jobRef(job), days: job ? daysSince(job.appliedDate) : 10, used: allowed(jobUsed(job)), next: ["Make the message shorter", "What if they don't reply?"] }, blocks: [P("Yes, a short follow-up is reasonable now.")] }));
  if (/got wrong|was my answer/.test(q)) return needs("practice", () => ({ answer: { kind: "mistake", used: allowed([{ source: "practice", label: "Accessibility practice" }]), next: ["Give me another example", "When should I use aria-label?"] }, blocks: [P("Your answer used a clickable div. A real button works with the keyboard and screen readers.")] }));
  if (/quiz me|practi[cs]e|prepare for|preparing for/.test(q)) return { answer: { kind: "prepare", job: job && jobRef(job), used: allowed([...jobUsed(job), { source: "practice", label: "Practice results" }]), next: ["Turn my dashboard project into an interview answer", "What questions should I ask the interviewer?"] }, blocks: [P(job ? `For ${job.company}, start with accessibility, then performance.` : "Start with accessibility, your lowest practice score.")] };
  if (/bullet|rewrite my|work experience|stronger/.test(q)) return needs("resumes", () => ({ answer: { kind: "rewrite", resume: resumes[0], used: allowed([{ source: "resumes", label: "Frontend Resume" }, { source: "profile", label: "Full profile" }]), next: ["Make it shorter", "Improve the next bullet"] }, blocks: [P("Here's a stronger version of your first bullet.")] }));
  if (/my resume/.test(q)) return needs("resumes", () => ({ answer: { kind: "which-resume", used: [] }, blocks: [P("Which resume should I use?")] }));
  if (/what should i do next|career direction|next in my career|switch (career|from)/.test(q)) return { answer: { kind: "career", used: allowed([{ source: "profile", label: "Full profile" }]) }, blocks: [P("Two quick questions first.")] };
  if (/salary|lpa|latest|in demand|current demand/.test(q)) return { answer: { kind: "web", used: [], web: [{ title: "Salary survey (sample source)", site: "salaries.example.com" }, { title: "Job market report (sample source)", site: "market.example.org" }], next: ["How should I bring this up with a recruiter?"] }, blocks: [P("I searched the web for current information. Treat any figure as an estimate, because pay varies by company, city and experience."), { kind: "list", items: ["Compare the full package, not only the fixed pay.", "Check two or more sources before you name a number.", "Give a range, and say what it's based on."] }] };
  if (/closure|teach me/.test(q)) return { answer: { kind: "general", used: [], next: ["I think it prints 1, then 2", "Show me a real use for this"] }, blocks: [P("A closure is a function that remembers the variables from the place it was created, even after that place has finished running."), { kind: "heading", text: "Step 1: see it work" }, { kind: "code", language: "javascript", text: "function counter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = counter();\nnext();\nnext();" }, P("The outer function has finished, but the inner one still holds on to count."), { kind: "heading", text: "Your turn" }, P("What do the two calls to next() return? Tell me your guess and we'll go to step 2.")] };
  if (/what can you help/.test(q)) return { answer: { kind: "general", used: [], next: ["Review my resume", "What should I do next in my career?"] }, blocks: [P("Ask me anything, from learning a topic to planning your job search. Here are a few things I do well:"), { kind: "list", items: ["Tell you if you're a good fit for a job, and what's missing.", "Review your resume and improve single lines.", "Explain interview topics and your practice mistakes.", "Check a job message for warning signs."] }] };
  return { answer: { kind: "general", used: [], next: ["Explain it more simply", "Give me an example"] } };
}
