/** Illustrative Ask ResKit content. Conversations, replies and context are sample data held in memory. */
export const askPath = (page: string) => `/designs/ask-ai/${page}`;

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "code"; lang: string; code: string }
  | { type: "tip"; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export type Message = { id: string; role: "user" | "ai"; blocks: Block[]; used?: string[]; followUps?: string[] };
export type Conversation = { id: string; title: string; when: "Today" | "Yesterday" | "Earlier"; pinned?: boolean; context: ContextState; messages: Message[] };

export type ContextState = { general: boolean; profile: boolean; resume: boolean; job: string; company: boolean; prep: boolean };
export const jobOptions = [
  { id: "", label: "No job selected" },
  { id: "northstar", label: "Senior Frontend Developer · Northstar Labs" },
  { id: "vertex", label: "Software Engineer · Vertex Labs" },
  { id: "riverstone", label: "Web Developer · Riverstone Labs" },
];
export const defaultContext: ContextState = { general: false, profile: true, resume: true, job: "northstar", company: false, prep: true };

export function contextLabels(c: ContextState): string[] {
  if (c.general) return [];
  const out: string[] = [];
  if (c.profile) out.push("Career profile");
  if (c.resume) out.push("Resume");
  if (c.job) out.push(jobOptions.find(j => j.id === c.job)?.label.split(" · ")[1] ?? "Job");
  if (c.company) out.push("Company info");
  if (c.prep) out.push("Practice results");
  return out;
}

export const starters = [
  { id: "learn", title: "Learn a concept", prompt: "Explain React Server Components with a simple example", hint: "Concepts with examples", tone: "blue" },
  { id: "interview", title: "Prepare for my interview", prompt: "What should I expect in the system design round for this role?", hint: "Uses your job and practice results", tone: "green" },
  { id: "career", title: "Plan my next career step", prompt: "What skills should I build to move from senior engineer to staff engineer?", hint: "Uses your profile", tone: "violet" },
  { id: "docs", title: "Improve my writing", prompt: "Make my last role's achievements sound more impactful", hint: "Uses your resume", tone: "gold" },
] as const;

export const groupOrder = ["Today", "Yesterday", "Earlier"] as const;

const ai = (id: string, blocks: Block[], used: string[] = [], followUps: string[] = []): Message => ({ id, role: "ai", blocks, used, followUps });
const you = (id: string, text: string): Message => ({ id, role: "user", blocks: [{ type: "p", text }] });

export const seedConversations: Conversation[] = [
  {
    id: "c1", title: "System design round at Northstar", when: "Today", pinned: true, context: defaultContext,
    messages: [
      you("m1", "What should I expect in the system design round for this role?"),
      ai("m2", [
        { type: "p", text: "For a **Senior Frontend Developer** role at Northstar Labs, the system design round usually centres on designing a client-heavy product. Based on the job description, expect something like a live analytics dashboard." },
        { type: "h", text: "What interviewers usually probe" },
        { type: "ul", items: ["**State and data flow:** where data lives and how updates reach the UI.", "**Rendering performance:** avoiding unnecessary re-renders, virtualising long lists.", "**Caching and freshness:** stale-while-revalidate, invalidation, optimistic updates.", "**Accessibility and resilience:** keyboard support, loading and error states."] },
        { type: "tip", text: "You led a Next.js migration at your last company. Prepare to explain the trade-offs you made. It's a strong story for this round." },
        { type: "p", text: "Your system design practice score is **35%**, so it's worth spending your next two sessions here." },
      ], ["Career profile", "Resume", "Northstar Labs", "Practice results"], ["Quiz me on this", "Give me a 4-step framework", "Explain caching strategies"]),
      you("m3", "Give me a 4-step framework I can reuse"),
      ai("m4", [
        { type: "p", text: "Here's a framework that works for most frontend design questions:" },
        { type: "ol", items: ["**Clarify:** users, scale, devices, and what must feel instant.", "**Model the data:** what is fetched, cached and derived on the client.", "**Design the UI architecture:** components, state, and rendering strategy.", "**Cover quality:** performance, accessibility, errors, and how you'd measure success."] },
        { type: "table", head: ["Step", "Time", "Say out loud"], rows: [["Clarify", "3 min", "\"Who uses this, and what must be real-time?\""], ["Model data", "7 min", "\"Server state vs UI state\""], ["Architecture", "12 min", "\"Selectors, memoisation, virtualisation\""], ["Quality", "5 min", "\"How I'd verify it's fast\""]] },
      ], ["Career profile", "Northstar Labs"], ["Practise this in an assessment"]),
    ],
  },
  { id: "c2", title: "Explain TypeScript generics", when: "Yesterday", context: { ...defaultContext, job: "", company: false, prep: false }, messages: [
    you("m1", "Explain TypeScript generics with an example"),
    ai("m2", [{ type: "p", text: "Generics let a function or type work with many types while staying type-safe." }, { type: "code", lang: "ts", code: "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst n = first([1, 2, 3]);      // number | undefined\nconst s = first([\"a\", \"b\"]);    // string | undefined" }, { type: "p", text: "`T` is a placeholder that TypeScript fills in from the argument, so the return type always matches the input." }], ["Career profile"], ["Show a constrained generic", "Quiz me on generics"]),
  ] },
  { id: "c3", title: "Salary negotiation tips", when: "Earlier", context: { ...defaultContext, general: true }, messages: [
    you("m1", "How do I negotiate a salary offer?"),
    ai("m2", [{ type: "p", text: "Start by researching the market range, then anchor your ask slightly above your target and justify it with specific impact." }, { type: "ul", items: ["Ask for the full compensation breakdown first.", "Negotiate once you have a written offer.", "Be ready to trade base for equity or a signing bonus."] }], [], []),
  ] },
  { id: "c4", title: "Behavioural: conflict story", when: "Earlier", context: defaultContext, messages: [
    you("m1", "Help me structure a story about a team conflict"),
    ai("m2", [{ type: "p", text: "Use **STAR**: Situation, Task, Action, Result. Keep the conflict specific and focus on what you did." }], ["Resume"], []),
  ] },
];

/** Canned replies keyed by simple keywords. A real product would call the AI service. */
export function replyFor(text: string, ctx: ContextState): Message {
  const t = text.toLowerCase();
  const used = contextLabels(ctx);
  const id = "m" + Math.random().toString(36).slice(2, 8);
  if (/(closure|explain|server component|example|code|generic)/.test(t)) {
    return ai(id, [
      { type: "p", text: "A **closure** is a function that remembers the variables from the place it was created, even after that place has finished running." },
      { type: "code", lang: "js", code: "function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = makeCounter();\nnext(); // 1\nnext(); // 2" },
      { type: "p", text: "`count` stays private to `makeCounter`, yet each call to `next` can still read and update it. Interviewers often ask for this pattern when discussing encapsulation and memoisation." },
    ], used, ["Where do closures cause bugs?", "Quiz me on closures"]);
  }
  if (/(interview|prepare|expect|round|practice)/.test(t)) {
    return ai(id, [
      { type: "p", text: ctx.general ? "Here's a general way to prepare for any technical interview." : "Based on your profile and your Northstar Labs job description, here's where I'd focus this week." },
      { type: "ol", items: ["**System design:** two written practice sessions on rendering performance and caching.", "**TypeScript:** one short MCQ set on generics and utility types.", "**Stories:** write down your Next.js migration story using STAR."] },
      { type: "tip", text: "Short, frequent practice beats one long session. Aim for 20 minutes a day." },
    ], used, ["Start a practice session", "Make a 7-day plan"]);
  }
  return ai(id, [
    { type: "p", text: ctx.general ? "Happy to help. Here's a short, general answer to get you started." : "Here's a quick answer tailored to your background." },
    { type: "ul", items: ["Start with the outcome you want, then work backwards.", "Use one concrete example from your recent work.", "Keep it brief, then expand on what the other person asks about."] },
    { type: "p", text: "Tell me more about what you're working on and I can make this more specific." },
  ], used, ["Make it more specific", "Give me an example"]);
}
