import type { JobApplication } from "../job-applications/application.types";
import type { ResponseBlock } from "../ask-ai/ask-data";

/* Sample answers for the Ask ResKit prototype. A real model replaces `resolveAnswer`; the shapes are what the screen renders. */
export type SourceId = "profile" | "resumes" | "applications" | "practice" | "mail";
export type UsedItem = { source: SourceId | "memory" | "file"; label: string };
export type WebSource = { title: string; site: string };
export type JobRef = { id: string; title: string; company: string };
export type AnswerKind = "general" | "fit" | "which-resume" | "review" | "rewrite" | "which-job" | "tailor" | "prepare" | "mistake" | "lesson" | "scam" | "memory" | "career" | "compare" | "follow-up" | "web" | "off" | "error";
export type Answer = { kind: AnswerKind; job?: JobRef; resume?: string; used: UsedItem[]; web?: WebSource[]; memoryId?: string; off?: SourceId; about?: "fit" | "tailor" | "offers" | "time" | "follow-up" | "verify" | "proof" | "move" | "local" | "manager"; /** Career direction only: the role to plan for. */ role?: string; /** Learning a topic only: which step to show. */ step?: number; /** Scam check only: the message that was checked. */ message?: string; instructions?: string[]; next?: string[]; days?: number; /** Resume rewrite only: which bullet, and whether the short version was asked for. */ line?: "first" | "next"; short?: boolean; /** The career profile chosen for new chats. */ profile?: string };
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
/* Applications that can still move, the furthest along first. */
export const openStages: string[] = ["interviewing", "shortlisted", "applied"];
/* Days since anything happened on a job, and how long to wait before a follow-up. */
export const quietDays = (j: JobApplication) => daysSince((j.history.at(-1)?.at ?? j.appliedDate).slice(0, 10));
export const followUpAfter = 7;
export const jobRef = (j: JobApplication): JobRef => ({ id: j.id, title: j.title, company: j.company });

/* ---------- Home suggestions: simple rules over existing data, no AI call ---------- */
export type Suggestion = { id: string; tone: "gold" | "blue" | "teal" | "green" | "violet"; reason: string; question: string; /** Job search items only: what to do, about which job, where it stands and what the answer gives. */ job?: { title: string; about: string; state: string; detail: string } };
export function suggestions(jobs: JobApplication[]): Suggestion[] {
  if (!jobs.length) return [
    { id: "s1", tone: "green", reason: "Start here", question: "What can you help me with?" },
    { id: "s2", tone: "blue", reason: "Improve your resume", question: "Review my resume" },
    { id: "s3", tone: "teal", reason: "Find a direction", question: "What should I do next in my career?" },
    { id: "s4", tone: "gold", reason: "Stay safe", question: "Is this job message a scam?" },
  ];
  const out: Suggestion[] = [];
  const interview = jobs.find(j => j.status === "interviewing");
  const offers = jobs.filter(j => j.status === "offer");
  const quiet = jobs.find(j => j.status === "applied" && daysSince(j.appliedDate) >= 10);
  if (interview) out.push({ id: "interview", tone: "gold", reason: `Interviewing at ${interview.company}`, question: `What should I prepare for my ${interview.company} interview?`, job: { title: "Prepare for your interview", about: `${interview.title}, ${interview.company}`, state: "Interviewing", detail: "See which topics to study first" } });
  if (offers.length > 1) out.push({ id: "offers", tone: "green", reason: `${offers.length} offers waiting`, question: `Compare my offers from ${offers[0].company} and ${offers[1].company}`, job: { title: "Compare your offers", about: `${offers[0].company}, ${offers[1].company}`, state: `${offers.length} offers`, detail: "See which one suits you better" } });
  out.push({ id: "practice", tone: "blue", reason: "45% in accessibility practice", question: "Explain the accessibility question I got wrong", job: { title: "Review your wrong answer", about: "Accessibility practice", state: "45% score", detail: "See a better answer and why" } });
  if (quiet) out.push({ id: "quiet", tone: "teal", reason: `No update for ${daysSince(quiet.appliedDate)} days`, question: `Should I follow up with ${quiet.company}?`, job: { title: "Follow up or wait?", about: `${quiet.title}, ${quiet.company}`, state: `${daysSince(quiet.appliedDate)} days, no reply`, detail: "Get a polite message to send" } });
  return out.slice(0, 4);
}

/* ---------- Scam check: one serious sign is high risk, weaker signs alone mean be careful ---------- */
export type ScamSign = { id: string; weight: "serious" | "weak"; title: string; why: string };
const signRules: (ScamSign & { test: RegExp })[] = [
  { id: "money", weight: "serious", test: /(?<!we |we'll |will )\bpay (₹|rs|inr|a |the )|registration (fee|charge)|(security|refundable) deposit|processing fee|training fee/i, title: "It asks for money", why: "Real companies don't charge you to join" },
  { id: "secret", weight: "serious", test: /\botp\b|password|card number|\bcvv\b|upi pin/i, title: "It asks for a code or bank secret", why: "Nobody needs your OTP or PIN to hire you" },
  { id: "selected", weight: "weak", test: /you (are|have been|'re) selected|offer letter is ready|job is confirmed/i, title: "You were selected without an interview", why: "" },
  { id: "email", weight: "weak", test: /@(gmail|yahoo|outlook|hotmail|rediffmail)\./i, title: "It uses a personal email address", why: "Some small companies do this too" },
  { id: "papers", weight: "weak", test: /aadhaar|\bpan\b|bank details/i, title: "It asks for ID or bank details early", why: "Share these only after a signed offer" },
  { id: "chat", weight: "weak", test: /telegram|whatsapp/i, title: "It moves you to a chat app", why: "Ask for a company email too" },
  { id: "rush", weight: "weak", test: /urgent|immediately|within \d+ hours|today only|last chance/i, title: "It rushes you", why: "A real offer gives you time to check" },
  { id: "link", weight: "weak", test: /https?:\/\/|www\./i, title: "It has a link", why: "I didn't open it. Don't open it until you've checked" },
];
export const scamSigns = (message: string): ScamSign[] => signRules.filter(r => r.test.test(message)).map(({ id, weight, title, why }) => ({ id, weight, title, why }));
export const scamLevel = (signs: ScamSign[]) => signs.some(s => s.weight === "serious") ? "high" : signs.length ? "careful" : "none";
export const scamText = { high: { title: "High risk", line: "Don't pay or share anything" }, careful: { title: "Be careful", line: "Check with the company first" }, none: { title: "No warning signs found", line: "This doesn't prove that it's real" } };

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
  const talkedAbout = resume ?? (/full.?stack resume/i.test(env.earlier) ? resumes[1] : resumes[0]);
  const jobUsed = (j?: JobApplication): UsedItem[] => j ? [{ source: "applications", label: `${j.company} job` }] : [];
  const needs = (id: SourceId, make: () => Resolved): Resolved => k.sources[id] ? make() : { answer: { kind: "off", off: id, used: [] }, blocks: [P(`${sourceInfo[id].label} is turned off, so I can't use it here.`)] };
  const allowed = (items: UsedItem[]) => items.filter(u => u.source === "memory" ? k.memoryOn : u.source === "file" || k.sources[u.source]);

  if (/connection drops/.test(q)) return { answer: { kind: "error", used: [] }, blocks: [P("Something went wrong.")] };
  if (/already paid|i paid\b/.test(q)) return { answer: { kind: "general", used: [], next: ["How do I report this message?"] }, blocks: [P("Act now. The sooner you report it, the better the chance to stop the payment."), { kind: "list", items: ["Call your bank or UPI app and tell them it was fraud. Ask them to block the payment.", "Call 1930, the national cyber crime helpline.", "File a complaint at cybercrime.gov.in. Keep the complaint number.", "Save everything: the messages, the phone number, the email and the payment receipt.", "Don't pay again, even if they promise a refund."] }, P("This happens to many people, and it isn't your fault.")] };
  if (/report (this|the|a) (message|scam|job|email)/.test(q)) return { answer: { kind: "general", used: [], next: ["I already paid. What should I do?"] }, blocks: [P("It takes a few minutes, and it helps protect other people:"), { kind: "list", items: ["If you lost money, call 1930 first, then file a complaint at cybercrime.gov.in.", "If you didn't pay, report the call, SMS or WhatsApp message at sancharsaathi.gov.in.", "Report the sender in your email or chat app too, then block them.", "Take screenshots before you block or delete anything."] }] };
  if (/message to the real company/.test(q)) return { answer: { kind: "follow-up", about: "verify", used: [], next: ["How do I report this message?"] }, blocks: [P("Send this to the contact on the company's own website.")] };
  if (/asks? for proof/.test(q)) return { answer: { kind: "follow-up", about: "proof", used: [], next: ["How do I report this message?"] }, blocks: [P("Here's a polite reply that asks for proof.")] };
  if (/scam|is this\b.{0,20}\b(real|genuine|fake)|registration fee|you (are|have been) selected|pay (₹|rs)/.test(q)) {
    if (prompt.length < 60 && !/@|₹|https?:/.test(q)) return { answer: { kind: "general", used: [] }, blocks: [P("I can check it for you. Paste the full message here, or attach a screenshot. Include the sender's email or phone number if you have it."), P("Until then, don't pay anything or share your Aadhaar, PAN or bank details.")] };
    const level = scamLevel(scamSigns(prompt));
    return { answer: { kind: "scam", message: prompt, used: [], web: [{ title: "Company careers page", site: "careers.example.com" }, { title: "Reports of similar messages", site: "reports.example.org" }], next: ["How do I report this message?", ...(level === "high" ? ["I already paid. What should I do?"] : [])].slice(level === "none" ? 1 : 0) }, blocks: [P(`${scamText[level].title}. ${scamText[level].line}.`)] };
  }
  const stays: UsedItem[] = k.memory.some(m => /relocate/i.test(m.text)) ? [{ source: "memory", label: "Can't relocate" }] : [];
  if (/asks me to (move|relocate)/.test(q)) return { answer: { kind: "follow-up", about: "move", used: allowed(stays), next: ["Which of my applications don't need a move?"] }, blocks: [P("Say it early and keep it short.")] };
  if (/don'?t need a move|in chennai or remote|without (moving|relocating)/.test(q)) return needs("applications", () => ({ answer: { kind: "compare", about: "local", used: allowed([{ source: "applications", label: `${env.jobs.length} applications` }, ...stays]), next: ["What should I say if a recruiter asks me to move?"] }, blocks: [P("These jobs are remote or in Chennai.")] }));
  if (/remember/.test(q) && /aadhaar|\bpan\b|passport|bank|account number|password|\botp\b|health|medical/.test(q)) return { answer: { kind: "general", used: [] }, blocks: [P("I won't save that. I never remember ID, bank or health details, to keep you safe."), P("Your message is still in this chat. Delete the chat if you don't want to keep it.")] };
  if (/can'?t relocate|cannot relocate|remember that|keep answers|i prefer/.test(q) && k.memoryOn) {
    const relocate = /relocate/.test(q);
    const text = relocate ? (/chennai/.test(q) ? "Can't relocate: only Chennai or remote jobs" : "Can't relocate") : prompt.replace(/^(please )?remember that /i, "").replace(/^./, c => c.toUpperCase());
    return { answer: { kind: "memory", used: [], next: relocate ? ["What should I say if a recruiter asks me to move?"] : [] }, remember: text, blocks: [P(relocate ? "Got it. I'll put jobs you can do without moving first, and I'll point out when a job needs relocation." : "Got it. I'll keep that in mind from now on.")] };
  }
  if (resume && (env.lastKind === "review" || env.lastKind === "which-resume" || /review|good|ready|weak|use my/.test(q))) return needs("resumes", () => ({ answer: { kind: "review", resume, job: job && jobRef(job), used: allowed([{ source: "resumes", label: resume }, ...jobUsed(job)]), next: ["Make my first bullet stronger", job ? `Customize this resume for ${job.company}` : "Customize my resume for a job"] }, blocks: [P(`Here are the three fixes that would help ${resume} most.`)] }));
  if (/customi[sz]e|tailor|cover letter/.test(q)) return needs("applications", () => {
    if (!job) return { answer: { kind: "which-job", about: "tailor", used: [] }, blocks: [P("Which job should I set this up for?")] };
    const instructions = [/one page/.test(q) && "Keep it to one page", /payment/.test(q) && "Focus on payments work", /performance/.test(q) && "Focus on performance work", /cover letter/.test(q) && "Include a cover letter"].filter((x): x is string => !!x);
    return { answer: { kind: "tailor", job: jobRef(job), instructions, profile: k.profile, used: allowed(jobUsed(job)), next: [`Am I a good fit for ${job.company}?`, `What should I prepare for ${job.company}?`] }, blocks: [P(`I'll set this up in Resume Studio for ${job.title} at ${job.company}.`)] };
  });
  if (/good fit|right fit|am i (a )?fit|skill gap|missing for/.test(q)) return needs("applications", () => {
    if (!job) return { answer: { kind: "which-job", about: "fit", used: [] }, blocks: [P("Which job do you mean?")] };
    return { answer: { kind: "fit", job: jobRef(job), used: allowed([...jobUsed(job), { source: "profile", label: "Full profile" }, { source: "resumes", label: "Frontend Resume" }]), next: [`What should I prepare for ${job.company}?`, "Which application should I focus on?"] }, blocks: [P(`Good fit for ${job.title} at ${job.company}. You meet 3 of 5 key requirements.`)] };
  });
  if (/time to decide/.test(q)) return { answer: { kind: "follow-up", about: "time", used: [], next: ["What should I check before accepting?"] }, blocks: [P("Asking for time is normal. Here's a short message you can send.")] };
  if (/before (accepting|i accept)/.test(q)) return { answer: { kind: "general", used: [], next: ["Help me ask for time to decide"] }, blocks: [P("Check these five things in the written offer:"), { kind: "list", items: ["Pay: how much is fixed, and how much is a bonus that can change.", "Joining date: does it work with your current notice period?", "Rules for leaving: the new notice period, and any bond or penalty.", "Work place: office days, working hours and the city.", "Your role: the job title, and who you'll report to."] }, P("Don't resign from your current job until you have the signed offer letter.")] };
  if (/compare.*(offer|job)|which.*(offer|job|application)/.test(q)) return needs("applications", () => {
    const offers = /offer/.test(q), count = env.jobs.filter(j => j.status === "offer").length;
    const local = k.memoryOn && k.memory.some(m => /relocate/i.test(m.text));
    return { answer: { kind: "compare", about: offers ? "offers" : undefined, used: allowed([{ source: "applications", label: offers ? `${count} offer${count === 1 ? "" : "s"}` : `${env.jobs.length} applications` }, { source: "profile", label: "Full profile" }, ...(local ? [{ source: "memory" as const, label: "Can't relocate" }] : [])]), next: offers ? ["Help me ask for time to decide", "What should I check before accepting?"] : env.jobs.some(j => j.status === "interviewing") ? ["Should I follow up on any of these?"] : [] }, blocks: [P("Here's how they compare for you.")] };
  });
  const shorterNote = env.lastKind === "follow-up" && /shorter/.test(q);
  if (/don'?t reply|no reply/.test(q)) return { answer: { kind: "general", used: [], next: ["Which application should I focus on?"] }, blocks: [P("If you still hear nothing a week after your message:"), { kind: "list", items: ["Send one last short message, or try another person in the company.", "After that, stop. More messages won't help.", "Mark the application as on hold, and give your time to other jobs."] }, P("No reply is common, and it isn't always about you. Some companies pause hiring or never send updates.")] };
  if (shorterNote || /follow up|follow-up/.test(q)) return needs("applications", () => {
    const about = /any of (these|them|my)/.test(q) ? undefined : job;
    if (!about) return { answer: { kind: "which-job", about: "follow-up", used: [] }, blocks: [P("Which application do you want to follow up on?")] };
    const days = quietDays(about), ready = openStages.includes(about.status) && days >= followUpAfter;
    return { answer: { kind: "follow-up", job: jobRef(about), days, short: shorterNote, used: allowed(jobUsed(about)), next: ready ? [...(shorterNote ? [] : ["Make the message shorter"]), "What if they don't reply?"] : [] }, blocks: [P(ready ? "Yes, a short follow-up is reasonable now." : "You don't need to follow up yet.")] };
  });
  const another = env.lastKind === "mistake" && /another example/.test(q);
  if (another || /got wrong|was my answer/.test(q)) return needs("practice", () => ({ answer: { kind: "mistake", line: another ? "next" : "first", used: allowed([{ source: "practice", label: "Accessibility practice" }]), next: [...(another ? [] : ["Give me another example"]), "When should I use aria-label?"] }, blocks: [P(another ? "An image you can click has the same problem. Put it inside a button and give it a name." : "Your answer used a clickable div. A real button works with the keyboard and screen readers.")] }));
  if (/aria-label/.test(q)) return { answer: { kind: "general", used: [], next: ["What should I practise next?"] }, blocks: [P("Use aria-label when a control has no text that people can read, such as a close button with only an icon."), { kind: "code", language: "html", text: '<button aria-label="Close menu">\n  <svg aria-hidden="true">...</svg>\n</button>' }, { kind: "list", items: ["Use it for icon buttons, and for a search box with no visible label.", "Don't use it when the button already has clear text. The text is enough.", "Don't use it on a plain div or span. Most screen readers ignore it there."] }, P("In an interview, say you use visible text first, and aria-label only when there is none.")] };
  if (/into an interview answer/.test(q)) return needs("profile", () => ({ answer: { kind: "general", used: allowed([{ source: "profile", label: "Full profile" }]), next: ["What questions should I ask the interviewer?"] }, blocks: [P("Here's your dashboard project as a one-minute answer. I only used what's in your profile."), { kind: "list", items: ["The situation: our company dashboard was built page by page, so the same parts looked and worked differently.", "My job: I was asked to make the parts reusable.", "What I did: I built shared React and TypeScript components, and made sure each one works with a keyboard.", "The result: add yours here. For example, how much time it saved the team."] }, P("Do you know the result? Tell me, and I'll finish the last line. I won't make one up.")] }));
  if (/ask the interviewer/.test(q)) return { answer: { kind: "general", used: allowed(jobUsed(job)), next: ["Turn my dashboard project into an interview answer"] }, blocks: [P("Ask two or three of these. They show interest, and the answers help you decide:"), { kind: "list", items: ["What would you want me to finish in the first three months?", "How does the team review code and share feedback?", "Who looks after shared components and accessibility today?", "What are the next steps after this interview?"] }, P("Leave salary and leave policy for the HR round, unless they bring it up.")] };
  if (/quiz me|practi[cs]e|prepare for|preparing for/.test(q)) return { answer: { kind: "prepare", job: job && jobRef(job), used: allowed([...jobUsed(job), { source: "practice", label: "Practice results" }]), next: ["Turn my dashboard project into an interview answer", "What questions should I ask the interviewer?"] }, blocks: [P(job ? `For ${job.company}, start with accessibility, then GraphQL.` : "Start with accessibility, your lowest practice score.")] };
  const shorter = env.lastKind === "rewrite" && /shorter/.test(q);
  if (shorter || /bullet|rewrite my|work experience|stronger/.test(q)) return needs("resumes", () => {
    const line = /next bullet/.test(q) || (shorter && /next bullet/i.test(env.earlier)) ? "next" as const : "first" as const;
    return { answer: { kind: "rewrite", resume: talkedAbout, line, short: shorter, used: allowed([{ source: "resumes", label: talkedAbout }, { source: "profile", label: "Full profile" }]), next: [...(shorter ? [] : ["Make it shorter"]), line === "first" ? "Improve the next bullet" : `Review my ${talkedAbout}`] }, blocks: [P(`Here's a ${shorter ? "shorter" : "stronger"} version of your ${line === "first" ? "first" : "second"} bullet.`)] };
  });
  if (/my resume/.test(q)) return needs("resumes", () => ({ answer: { kind: "which-resume", used: [] }, blocks: [P("Which resume should I use?")] }));
  const towards = /first steps to (?:become|be) an? (.+?)[.?!]*$/i.exec(prompt)?.[1];
  if (towards) return { answer: { kind: "career", role: towards, used: allowed([{ source: "profile", label: "Full profile" }]), next: ["How do I tell my manager about my goal?"] }, blocks: [P(`Here are your first 4 weeks towards ${towards}.`)] };
  if (/tell my manager/.test(q)) return { answer: { kind: "follow-up", about: "manager", used: [] }, blocks: [P("Ask for a short talk first, and share the details there.")] };
  if (/what should i do next|career direction|next in my career|switch (career|from)/.test(q)) return { answer: { kind: "career", used: allowed([{ source: "profile", label: "Full profile" }]), web: [{ title: "Job market report (sample source)", site: "market.example.org" }, { title: "Open jobs (sample source)", site: "jobs.example.com" }], next: ["How do I tell my manager about my goal?", "What is the latest salary for these roles?"] }, blocks: [P("Two quick questions first, so my answer fits you.")] };
  if (/salary|lpa|latest|in demand|current demand/.test(q)) return { answer: { kind: "web", used: [], web: [{ title: "Salary survey (sample source)", site: "salaries.example.com" }, { title: "Job market report (sample source)", site: "market.example.org" }], next: ["How should I bring this up with a recruiter?"] }, blocks: [P("I searched the web for current information. Treat any figure as an estimate, because pay varies by company, city and experience."), { kind: "list", items: ["Compare the full package, not only the fixed pay.", "Check two or more sources before you name a number.", "Give a range, and say what it's based on."] }] };
  const learning = /closure/i.test(env.earlier);
  if (learning && /more simply/.test(q)) return { answer: { kind: "general", used: [], next: ["Closures, step 2"] }, blocks: [P("Think of a function that carries a small bag."), { kind: "list", items: ["When the function is created, it puts the variables around it into the bag.", "It takes the bag everywhere, even after the place that made it is gone.", "Each new function gets its own bag, so they don't mix."] }, P("The bag is the closure.")] };
  if (learning && /in an interview/.test(q)) return { answer: { kind: "general", used: [], next: ["Closures, step 3"] }, blocks: [P("Keep it to three short parts:"), { kind: "list", items: ["What it is: a closure is a function that remembers the variables around it.", "Why it helps: it keeps a value private, so other code can't change it by mistake.", "One example: a counter, or a button that can only send a payment once."] }, P("If they ask for a problem with closures, say they can keep data in memory for longer than you need.")] };
  if (/closure/.test(q)) {
    const step = Number(/step (\d)/.exec(q)?.[1] ?? 1);
    return { answer: { kind: "lesson", step, used: [], next: ["Explain it more simply", "How do I explain this in an interview?"] }, blocks: [P(["A closure is a function that remembers the variables around it.", "Each new function gets its own separate variables.", "A closure can stop something from running twice."][step - 1] ?? "JavaScript closures")] };
  }
  if (/what can you help/.test(q)) return { answer: { kind: "general", used: [], next: ["Review my resume", "What should I do next in my career?"] }, blocks: [P("Ask me anything, from learning a topic to planning your job search. Here are a few things I do well:"), { kind: "list", items: ["Tell you if you're a good fit for a job, and what's missing.", "Review your resume and improve single lines.", "Explain interview topics and your practice mistakes.", "Check a job message for warning signs."] }] };
  return { answer: { kind: "general", used: [], next: ["Explain it more simply", "Give me an example"] } };
}
