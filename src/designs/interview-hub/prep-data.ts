/** Illustrative preview data for the Interview Hub. Scores are sample values, not real candidate results. */
export type SkillImportance = "core" | "important" | "nice";
export type SkillScore = { name: string; importance: SkillImportance; score: number; change: number };
export type PracticeKind = "mcq" | "written" | "mixed";
export type Recommendation = { id: string; title: string; reason: string; kind: PracticeKind; questions: number; minutes: number; skill: string };
export type Activity = { id: string; title: string; kind: PracticeKind; date: string; score: number };
export type PrepJob = {
  id: string; company: string; title: string; status: "interviewing" | "shortlisted";
  stage: string; experience: string; readiness: number; readinessChange: number; assessments: number;
  skills: SkillScore[]; insight: string; recommendations: Recommendation[]; activity: Activity[];
};

export const importanceLabels: Record<SkillImportance, string> = { core: "Core", important: "Important", nice: "Nice to have" };
export const kindLabels: Record<PracticeKind, string> = { mcq: "MCQ", written: "Written answers", mixed: "MCQ + written" };

export const prepJobs: PrepJob[] = [
  {
    id: "northstar", company: "Northstar Labs", title: "Senior Frontend Developer", status: "interviewing",
    stage: "Technical round in 4 days", experience: "3–5 years", readiness: 68, readinessChange: 9, assessments: 9,
    skills: [
      { name: "System design", importance: "core", score: 35, change: 6 },
      { name: "TypeScript", importance: "core", score: 65, change: 12 },
      { name: "Next.js", importance: "important", score: 70, change: 4 },
      { name: "React", importance: "core", score: 80, change: 3 },
      { name: "JavaScript", importance: "important", score: 90, change: 0 },
    ],
    insight: "System design is a core requirement for this role and your lowest score. Two focused sessions on rendering performance and caching should lift it the most before your technical round.",
    recommendations: [
      { id: "r1", title: "Frontend system design fundamentals", reason: "Lowest score on a core skill", kind: "written", questions: 5, minutes: 20, skill: "System design" },
      { id: "r2", title: "TypeScript generics and utility types", reason: "Missed 3 of 8 last time", kind: "mcq", questions: 10, minutes: 12, skill: "TypeScript" },
      { id: "r3", title: "Next.js rendering strategies", reason: "Listed in the job description", kind: "mixed", questions: 8, minutes: 15, skill: "Next.js" },
    ],
    activity: [
      { id: "a1", title: "React hooks in depth", kind: "mcq", date: "18 Dec", score: 90 },
      { id: "a2", title: "Designing a live dashboard", kind: "written", date: "16 Dec", score: 41 },
      { id: "a3", title: "TypeScript type narrowing", kind: "mixed", date: "13 Dec", score: 64 },
    ],
  },
  {
    id: "vertex", company: "Vertex Labs", title: "Software Engineer", status: "shortlisted",
    stage: "Shortlisted 2 days ago", experience: "2–4 years", readiness: 54, readinessChange: 0, assessments: 3,
    skills: [
      { name: "Next.js", importance: "core", score: 58, change: 0 },
      { name: "JavaScript", importance: "core", score: 88, change: 2 },
      { name: "REST APIs", importance: "important", score: 47, change: 0 },
      { name: "Testing", importance: "nice", score: 40, change: 0 },
    ],
    insight: "You were just shortlisted. Start with Next.js, the core skill in this job description, then cover REST API design.",
    recommendations: [
      { id: "r4", title: "Next.js routing and data fetching", reason: "Core skill for this job", kind: "mixed", questions: 8, minutes: 15, skill: "Next.js" },
      { id: "r5", title: "Designing REST endpoints", reason: "Below 50% so far", kind: "written", questions: 4, minutes: 15, skill: "REST APIs" },
      { id: "r6", title: "Frontend testing basics", reason: "Mentioned as a plus", kind: "mcq", questions: 10, minutes: 10, skill: "Testing" },
    ],
    activity: [{ id: "a4", title: "JavaScript closures and scope", kind: "mcq", date: "17 Dec", score: 88 }],
  },
  {
    id: "riverstone", company: "Riverstone Labs", title: "Web Developer", status: "interviewing",
    stage: "HR round on 28 Dec", experience: "1–3 years", readiness: 81, readinessChange: 5, assessments: 6,
    skills: [
      { name: "Web performance", importance: "core", score: 74, change: 5 },
      { name: "HTML & CSS", importance: "core", score: 92, change: 1 },
      { name: "Behavioural", importance: "important", score: 70, change: 8 },
    ],
    insight: "You're in good shape technically. Your next round is with HR, so practise behavioural answers using your recent project stories.",
    recommendations: [
      { id: "r7", title: "Behavioural: ownership and conflict", reason: "Next round is HR", kind: "written", questions: 4, minutes: 15, skill: "Behavioural" },
      { id: "r8", title: "Core Web Vitals", reason: "Core skill for this job", kind: "mcq", questions: 10, minutes: 10, skill: "Web performance" },
    ],
    activity: [{ id: "a5", title: "CSS layout and specificity", kind: "mcq", date: "15 Dec", score: 92 }],
  },
];

export function scoreTone(score: number) { return score >= 75 ? "good" : score >= 50 ? "fair" : "low"; }

export const interviewHubPath = "/designs/interview-hub/overview";
export const hubSections = [
  { id: "overview", label: "Overview" },
  { id: "assessments", label: "Assessments" },
  { id: "analytics", label: "Analytics" },
  { id: "notes", label: "Notes" },
] as const;
