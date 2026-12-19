/** Illustrative practice content for the Interview Hub prototype. Questions, scores and feedback are sample data. */
import type { PracticeKind } from "./prep-data";

export const hubPath = (page: string) => `/designs/interview-hub/${page}`;

export type Difficulty = "adaptive" | "easy" | "medium" | "hard";
export const difficultyLabels: Record<Difficulty, string> = { adaptive: "Adaptive", easy: "Easy", medium: "Medium", hard: "Hard" };

export type AssessmentType = { id: PracticeKind | "coding" | "scenario" | "voice" | "video"; label: string; description: string; phase?: "V2" | "Future" };
export const assessmentTypes: AssessmentType[] = [
  { id: "mixed", label: "MCQ + written", description: "Concepts first, then explain your thinking. Best all-round practice." },
  { id: "mcq", label: "Multiple choice", description: "Quick checks of core concepts with instant explanations." },
  { id: "written", label: "Written answers", description: "Explain solutions in your own words and get detailed AI feedback." },
  { id: "coding", label: "Coding challenge", description: "Solve problems in an editor with real test cases.", phase: "V2" },
  { id: "voice", label: "Voice interview", description: "Answer out loud and get feedback on delivery.", phase: "V2" },
  { id: "video", label: "Video interview", description: "A realistic mock interview on camera.", phase: "Future" },
];

export type Criterion = { name: string; score: number; note: string };
export type WrittenFeedback = { score: number; criteria: Criterion[]; strengths: string[]; improvements: string[]; modelAnswer: string[] };
export type McqQuestion = { id: string; kind: "mcq"; skill: string; difficulty: Difficulty; prompt: string; options: string[]; answer: number; explanation: string };
export type WrittenQuestion = { id: string; kind: "written"; skill: string; difficulty: Difficulty; prompt: string; context?: string; hint: string; draft: string; feedback: WrittenFeedback };
export type Question = McqQuestion | WrittenQuestion;

export const sampleAssessment = {
  id: "as-2412",
  title: "Frontend system design fundamentals",
  job: "Senior Frontend Developer · Northstar Labs",
  kind: "mixed" as PracticeKind,
  difficulty: "adaptive" as Difficulty,
  questions: [
    {
      id: "q1", kind: "mcq", skill: "System design", difficulty: "medium",
      prompt: "A trading dashboard receives price updates every 200 ms. Which approach most reduces unnecessary React re-renders?",
      options: [
        "Keep every update in one top-level useState and pass it down as props",
        "Subscribe each widget to a store through selectors and batch updates once per animation frame",
        "Wrap every component in React.memo without changing how data flows",
        "Copy incoming data into local state inside a useEffect in each widget",
      ],
      answer: 1,
      explanation: "Selectors limit re-renders to the widgets whose data changed, and batching per frame caps work at the screen's refresh rate. React.memo alone can't help when the parent passes new props on every update.",
    },
    {
      id: "q2", kind: "written", skill: "System design", difficulty: "medium",
      prompt: "Your team's analytics dashboard becomes sluggish when live data updates every second. How would you diagnose and fix it?",
      context: "Assume a React app with around 40 widgets and a WebSocket feed.",
      hint: "Think in three stages: measure, find the cause, then reduce the work. Mention how you'd confirm the fix.",
      draft: "I would profile with React DevTools to find components that re-render unnecessarily. Then I'd memoize expensive children and move the live data into a store with selectors so only the affected widgets update.",
      feedback: {
        score: 68,
        criteria: [
          { name: "Technical accuracy", score: 8, note: "Profiling, memoization and selectors are all correct tools here." },
          { name: "Depth of understanding", score: 5, note: "Explain why the re-renders happen, not only which tool fixes them." },
          { name: "Relevance", score: 9, note: "Stays focused on the dashboard scenario." },
          { name: "Completeness", score: 6, note: "Missing update batching, list virtualisation and verification." },
          { name: "Clarity", score: 8, note: "Clear and easy to follow." },
        ],
        strengths: ["You measured before optimising, which interviewers look for.", "Choosing selectors over prop drilling shows a good grasp of state flow."],
        improvements: ["Batch or throttle socket updates, for example once per animation frame.", "Virtualise long tables so off-screen rows aren't rendered.", "Close by saying how you'd verify the fix: a performance budget and a before-and-after profile."],
        modelAnswer: ["Reproduce the slowdown and record a profile to find which components re-render and how long commits take.", "Identify the cause: a top-level state update re-rendering every widget on each message.", "Reduce update frequency by buffering socket messages and flushing once per frame.", "Limit what re-renders with a store and fine-grained selectors, and memoize expensive charts.", "Virtualise long lists, then profile again against a target such as commits under 16 ms."],
      },
    },
    {
      id: "q3", kind: "mcq", skill: "TypeScript", difficulty: "easy",
      prompt: "Which utility type makes every property of a User type optional?",
      options: ["Required<User>", "Partial<User>", "Readonly<User>", "Pick<User, keyof User>"],
      answer: 1,
      explanation: "Partial<T> maps every property of T to optional. Required does the opposite, and Readonly prevents reassignment.",
    },
    {
      id: "q4", kind: "written", skill: "System design", difficulty: "hard",
      prompt: "Design the client-side caching strategy for a product search page that must feel instant but always show fresh prices.",
      hint: "Separate data that changes rarely from data that changes often, and say what the user sees while data refreshes.",
      draft: "",
      feedback: {
        score: 74,
        criteria: [
          { name: "Technical accuracy", score: 8, note: "Stale-while-revalidate is a strong fit." },
          { name: "Depth of understanding", score: 7, note: "Good split between catalogue data and prices." },
          { name: "Relevance", score: 8, note: "Addresses both speed and freshness." },
          { name: "Completeness", score: 6, note: "Cache invalidation on price changes needs more detail." },
          { name: "Clarity", score: 8, note: "Well structured." },
        ],
        strengths: ["Separating product details from prices is the key insight.", "Showing cached results instantly while revalidating keeps the page fast."],
        improvements: ["Explain how price updates invalidate the cache, such as short TTLs or server events.", "Mention cache keys that include filters and pagination."],
        modelAnswer: ["Cache search results by a key that includes the query, filters and page.", "Serve cached results instantly and revalidate in the background.", "Fetch prices separately with a short TTL, or push changes over server events.", "Show a subtle refreshing state, never a blank page."],
      },
    },
    {
      id: "q5", kind: "mcq", skill: "Next.js", difficulty: "medium",
      prompt: "A marketing page changes once a day and must load fast for SEO. Which Next.js rendering strategy fits best?",
      options: ["Client-side rendering only", "Server-side rendering on every request", "Static generation with incremental revalidation", "Rendering on the edge for every request"],
      answer: 2,
      explanation: "Static generation serves pre-built HTML for speed and SEO, and incremental revalidation refreshes it on a schedule, such as daily, without a full rebuild.",
    },
  ] as Question[],
};

export type HistoryItem = { id: string; title: string; job: string; kind: PracticeKind; date: string; questions: number; score: number; minutes: number; skills: string[] };
export const assessmentHistory: HistoryItem[] = [
  { id: "h1", title: "React hooks in depth", job: "Northstar Labs", kind: "mcq", date: "18 Dec 2026", questions: 10, score: 90, minutes: 11, skills: ["React"] },
  { id: "h2", title: "JavaScript closures and scope", job: "Vertex Labs", kind: "mcq", date: "17 Dec 2026", questions: 10, score: 88, minutes: 9, skills: ["JavaScript"] },
  { id: "h3", title: "Designing a live dashboard", job: "Northstar Labs", kind: "written", date: "16 Dec 2026", questions: 4, score: 41, minutes: 22, skills: ["System design"] },
  { id: "h4", title: "CSS layout and specificity", job: "Riverstone Labs", kind: "mcq", date: "15 Dec 2026", questions: 10, score: 92, minutes: 8, skills: ["HTML & CSS"] },
  { id: "h5", title: "TypeScript type narrowing", job: "Northstar Labs", kind: "mixed", date: "13 Dec 2026", questions: 8, score: 64, minutes: 16, skills: ["TypeScript"] },
  { id: "h6", title: "Behavioural: tell me about a conflict", job: "Riverstone Labs", kind: "written", date: "11 Dec 2026", questions: 3, score: 70, minutes: 18, skills: ["Behavioural"] },
  { id: "h7", title: "Next.js data fetching", job: "Northstar Labs", kind: "mixed", date: "9 Dec 2026", questions: 8, score: 66, minutes: 15, skills: ["Next.js"] },
  { id: "h8", title: "JavaScript event loop", job: "General practice", kind: "mcq", date: "6 Dec 2026", questions: 10, score: 80, minutes: 10, skills: ["JavaScript"] },
];

export const weeklyScores = [
  { week: "Week 1", score: 62, easy: 6, medium: 3, hard: 0 },
  { week: "Week 2", score: 64, easy: 8, medium: 6, hard: 1 },
  { week: "Week 3", score: 66, easy: 5, medium: 10, hard: 2 },
  { week: "Week 4", score: 69, easy: 4, medium: 12, hard: 4 },
  { week: "Week 5", score: 72, easy: 3, medium: 11, hard: 7 },
  { week: "Week 6", score: 76, easy: 2, medium: 12, hard: 9 },
];

export type SkillStat = { name: string; score: number; change: number; level: Difficulty; answered: number; accuracy: number };
export const skillStats: SkillStat[] = [
  { name: "JavaScript", score: 90, change: 2, level: "hard", answered: 46, accuracy: 91 },
  { name: "HTML & CSS", score: 88, change: 1, level: "hard", answered: 22, accuracy: 89 },
  { name: "React", score: 80, change: 3, level: "hard", answered: 38, accuracy: 84 },
  { name: "Next.js", score: 70, change: 4, level: "medium", answered: 24, accuracy: 72 },
  { name: "TypeScript", score: 65, change: 12, level: "medium", answered: 30, accuracy: 68 },
  { name: "Data structures", score: 52, change: -3, level: "easy", answered: 14, accuracy: 55 },
  { name: "System design", score: 35, change: 6, level: "easy", answered: 12, accuracy: 40 },
];

export type NoteSource = "feedback" | "ask" | "manual";
export type PrepNote = { id: string; title: string; body: string; source: NoteSource; job: string; skill: string; date: string; pinned?: boolean };
export const noteSourceLabels: Record<NoteSource, string> = { feedback: "From feedback", ask: "From Ask ResKit", manual: "My note" };
export const seedNotes: PrepNote[] = [
  { id: "n1", title: "Dashboard performance checklist", body: "Profile first. Batch socket updates once per frame. Use selectors so only changed widgets re-render. Virtualise long tables. Profile again against a 16 ms budget.", source: "feedback", job: "Northstar Labs", skill: "System design", date: "19 Dec", pinned: true },
  { id: "n2", title: "My Next.js migration story", body: "Situation: legacy CRA app with slow first load. Action: led an incremental move to Next.js, page by page. Result: first contentful paint down 38%. What I'd change: set up performance budgets earlier.", source: "manual", job: "Northstar Labs", skill: "Behavioural", date: "17 Dec" },
  { id: "n3", title: "When to use Partial, Pick and Omit", body: "Partial for update payloads, Pick to expose a safe subset, Omit to remove internal fields such as passwordHash before sending to the client.", source: "ask", job: "General practice", skill: "TypeScript", date: "14 Dec" },
  { id: "n4", title: "Questions to ask the interviewer", body: "How does the team measure frontend performance? What does the design system look like? How are architecture decisions made?", source: "manual", job: "Northstar Labs", skill: "Behavioural", date: "12 Dec" },
];
