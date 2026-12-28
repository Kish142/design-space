import type { Assessment, AssessmentStatus, HubJob, PracticeType, SkillLevel, SkillSummary } from "./hub.types";

/** Fictional preview data. Every total on the hub is calculated from these records. */

export const practiceTypes: { id: PracticeType; label: string; description: string; detail: string }[] = [
  { id: "mcq", label: "Multiple choice", description: "Check key concepts with instant explanations.", detail: "10 questions · 12 min" },
  { id: "written", label: "Written answers", description: "Explain your thinking and get marked feedback.", detail: "5 questions · 25 min" },
  { id: "interview", label: "Interview practice", description: "Answer realistic questions, one at a time.", detail: "5 questions · 30 min" },
  { id: "coding", label: "Coding practice", description: "Solve problems and run them against test cases.", detail: "3 problems · 45 min" },
];

export const typeLabels = Object.fromEntries(practiceTypes.map(type => [type.id, type.label])) as Record<PracticeType, string>;
export const statusLabels: Record<AssessmentStatus, string> = { ongoing: "Ongoing", pending: "Pending", completed: "Completed" };
export const levelLabels: Record<SkillLevel, string> = { strong: "Strong", developing: "Developing", "needs-work": "Needs work", "not-enough-data": "Not enough data" };

/** Below this many answered questions a score says too little to label the skill. */
export const minimumQuestions = 8;

export const hubJobs: HubJob[] = [
  { id: "northstar", company: "Northstar Labs", title: "Senior Frontend Developer", status: "interviewing", stage: "Technical round in 4 days", skills: ["System design", "TypeScript", "React", "JavaScript", "Accessibility"],
    round: "Technical round", interview: { daysLeft: 4, date: "Mon, 2 November", time: "11:00 AM", format: "Video call" },
    plan: [
      { id: "n1", title: "React hooks in depth", type: "mcq", state: "done", detail: "Scored 90%", minutes: 12 },
      { id: "n2", title: "TypeScript utility types", type: "mcq", state: "current", detail: "4 questions left", minutes: 5 },
      { id: "n3", title: "Accessibility basics", type: "mcq", state: "todo", detail: "Not tested yet", minutes: 12 },
    ] },
  { id: "vertex", company: "Vertex Labs", title: "Software Engineer", status: "shortlisted", stage: "Interview not scheduled", skills: ["Next.js", "JavaScript", "REST APIs", "Testing"],
    plan: [
      { id: "v1", title: "Next.js data fetching", type: "mcq", state: "current", detail: "Not tested yet", minutes: 12 },
      { id: "v2", title: "Testing basics", type: "mcq", state: "todo", detail: "Not tested yet", minutes: 12 },
      { id: "v3", title: "Designing REST endpoints", type: "written", state: "todo", detail: "Last score 60%", minutes: 25 },
    ] },
  { id: "riverstone", company: "Riverstone Labs", title: "Web Developer", status: "interviewing", stage: "HR round in 6 days", skills: ["Communication", "HTML & CSS", "Web performance"],
    round: "HR round", interview: { daysLeft: 6, date: "Wed, 4 November", time: "3:30 PM", format: "Phone call" },
    plan: [
      { id: "r1", title: "Tell me about a conflict", type: "interview", state: "done", detail: "Scored 72%", minutes: 30 },
      { id: "r2", title: "Introduce yourself", type: "interview", state: "current", detail: "HR round question", minutes: 10 },
      { id: "r3", title: "Web performance basics", type: "mcq", state: "todo", detail: "Not tested yet", minutes: 12 },
    ] },
];

export const hubAssessments: Assessment[] = [
  { id: "o1", title: "TypeScript utility types", type: "mcq", skill: "TypeScript", status: "ongoing", jobId: "northstar", questions: 10, answered: 6, maxMarks: 20, minutes: 12, when: "Today" },
  { id: "o2", title: "Designing a search page", type: "written", skill: "System design", status: "ongoing", jobId: "northstar", questions: 5, answered: 2, maxMarks: 50, minutes: 25, when: "Yesterday" },
  { id: "p1", title: "Technical round mock interview", type: "interview", skill: "System design", status: "pending", jobId: "northstar", questions: 5, answered: 0, maxMarks: 50, minutes: 30, when: "Today" },
  { id: "p2", title: "Next.js data fetching", type: "mcq", skill: "Next.js", status: "pending", jobId: "vertex", questions: 10, answered: 0, maxMarks: 20, minutes: 12, when: "Yesterday" },
  { id: "p3", title: "Debounce and throttle", type: "coding", skill: "JavaScript", status: "pending", questions: 3, answered: 0, maxMarks: 60, minutes: 45, when: "3 days ago" },
  { id: "c1", title: "React hooks in depth", type: "mcq", skill: "React", status: "completed", jobId: "northstar", questions: 10, answered: 10, marks: 18, maxMarks: 20, minutes: 12, when: "Today" },
  { id: "c2", title: "Tell me about a conflict", type: "interview", skill: "Communication", status: "completed", jobId: "riverstone", questions: 5, answered: 5, marks: 36, maxMarks: 50, minutes: 30, when: "2 days ago" },
  { id: "c3", title: "Designing a live dashboard", type: "written", skill: "System design", status: "completed", jobId: "northstar", questions: 5, answered: 5, marks: 26, maxMarks: 50, minutes: 25, when: "3 days ago" },
  { id: "c4", title: "Array and string problems", type: "coding", skill: "JavaScript", status: "completed", questions: 3, answered: 3, marks: 52, maxMarks: 60, minutes: 45, when: "4 days ago" },
  { id: "c5", title: "TypeScript type narrowing", type: "mcq", skill: "TypeScript", status: "completed", jobId: "northstar", questions: 10, answered: 10, marks: 14, maxMarks: 20, minutes: 12, when: "5 days ago" },
  { id: "c6", title: "CSS layout and specificity", type: "mcq", skill: "HTML & CSS", status: "completed", jobId: "riverstone", questions: 10, answered: 10, marks: 19, maxMarks: 20, minutes: 12, when: "6 days ago" },
  { id: "c7", title: "REST status codes", type: "mcq", skill: "REST APIs", status: "completed", jobId: "vertex", questions: 5, answered: 5, marks: 6, maxMarks: 10, minutes: 6, when: "1 week ago" },
  { id: "c8", title: "Caching basics", type: "written", skill: "System design", status: "completed", questions: 5, answered: 5, marks: 21, maxMarks: 50, minutes: 25, when: "1 week ago" },
  { id: "c9", title: "Closures and scope", type: "mcq", skill: "JavaScript", status: "completed", questions: 10, answered: 10, marks: 16, maxMarks: 20, minutes: 12, when: "2 weeks ago" },
  { id: "c10", title: "TypeScript basics", type: "mcq", skill: "TypeScript", status: "completed", questions: 10, answered: 10, marks: 11, maxMarks: 20, minutes: 12, when: "2 weeks ago" },
];

export const percentOf = (marks: number, maxMarks: number) => (maxMarks ? Math.round((marks / maxMarks) * 100) : 0);

export const countByStatus = (items: Assessment[], status: AssessmentStatus) => items.filter(item => item.status === status).length;

export function totalMarks(items: Assessment[]) {
  const completed = items.filter(item => item.status === "completed");
  const marks = completed.reduce((sum, item) => sum + (item.marks ?? 0), 0);
  const maxMarks = completed.reduce((sum, item) => sum + item.maxMarks, 0);
  return { marks, maxMarks, percent: percentOf(marks, maxMarks) };
}

function levelFor(percent: number, questions: number): SkillLevel {
  if (questions < minimumQuestions) return "not-enough-data";
  if (percent >= 80) return "strong";
  return percent >= 60 ? "developing" : "needs-work";
}

/** One row per assessed skill, weakest first, with thinly tested skills last. */
export function summariseSkills(items: Assessment[]): SkillSummary[] {
  const completed = items.filter(item => item.status === "completed");
  return [...new Set(completed.map(item => item.skill))].map(name => {
    const results = completed.filter(item => item.skill === name);
    const { marks, maxMarks, percent } = totalMarks(results);
    const questions = results.reduce((sum, item) => sum + item.questions, 0);
    const scores = results.map(item => percentOf(item.marks ?? 0, item.maxMarks));
    return {
      name, marks, maxMarks, percent, questions, assessments: results.length,
      change: scores.length > 1 ? scores[0] - scores[scores.length - 1] : undefined,
      level: levelFor(percent, questions),
    };
  }).sort((a, b) => Number(a.level === "not-enough-data") - Number(b.level === "not-enough-data") || a.percent - b.percent);
}

/** A job's required skills with results, untested first and then lowest score first. */
export function jobSkills(job: HubJob, skills: SkillSummary[]) {
  return job.skills
    .map(name => ({ name, result: skills.find(skill => skill.name === name) }))
    .sort((a, b) => (a.result?.percent ?? -1) - (b.result?.percent ?? -1));
}

/** The skill that most needs practice for a job: untested first, then the lowest score. */
export function nextSkillFor(job: HubJob, skills: SkillSummary[]) {
  return jobSkills(job, skills)[0].name;
}
