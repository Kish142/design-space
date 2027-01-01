import { today } from "./dates";
import type { HomeState } from "./home-state";

export type Job = {
  role: string;
  company: string;
  /** Applied, Shortlisted or Interviewing. Empty for an interview. */
  stage: string;
  round: string;
  date: string;
  time: string;
  /** Ids of the plan steps that are finished. */
  done: string[];
  practisedToday: boolean;
  finished: boolean;
};

export const profiles = ["Frontend Developer", "UI/UX Designer"];
export const profileSkillCount = 14;
export const allProfiles = "All profiles";

export const interviewers: Record<string, string> = {
  "Recruiter screening": "Recruiter",
  "Technical round": "Team lead",
  "Hiring manager round": "Hiring manager",
};

/** For each job: the profile skills that matter most for it, and why. */
const fits: Record<string, { skills: [string, string]; why: [string, string] }> = {
  [allProfiles]: { skills: ["React", "Figma"], why: ["A main skill in your Frontend Developer profile", "A main skill in your UI/UX Designer profile"] },
  "Frontend Developer": { skills: ["React", "JavaScript"], why: ["A main skill in your Frontend Developer profile", "Most frontend interviews ask about it"] },
  "UI/UX Designer": { skills: ["Figma", "HTML & CSS"], why: ["A main skill in your UI/UX Designer profile", "It is in your UI/UX Designer profile"] },
  "Senior Frontend Developer": { skills: ["React", "HTML & CSS"], why: ["Northstar Labs asks for React", "Northstar Labs asks for accessible pages"] },
  "Software Engineer": { skills: ["Next.js", "JavaScript"], why: ["Vertex Labs asks for Next.js", "Vertex Labs asks for JavaScript"] },
  "UI Engineer": { skills: ["HTML & CSS", "Figma"], why: ["Cloud Technologies asks for responsive pages", "Cloud Technologies asks for design systems"] },
};
/** A role that is not in the profile starts with the topics most people are asked. */
export const fitFor = (role: string) => fits[role] ?? { skills: [`${role} basics`, "problem solving"], why: [`Most ${role} interviews start here`, "It comes up in every role"] };
export const knownRole = (role: string) => role in fits;

export const currentJob = (state: HomeState) => state.jobs[state.current];
export const isJob = (state: HomeState) => currentJob(state).role !== allProfiles;
export const jobState = (job: Job): "soon" | "today" | "after" => (job.finished ? "after" : job.date === today ? "today" : "soon");
