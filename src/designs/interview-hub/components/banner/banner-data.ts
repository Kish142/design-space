import type { HubJob, PlanStep, SkillSummary } from "../../hub.types";

export type BannerProps = {
  job: HubJob;
  skills: { name: string; result?: SkillSummary }[];
  onJob: (id: string) => void;
  onStep: (step: PlanStep) => void;
};

export const initials = (company: string) => company.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
export const levelOf = (result?: SkillSummary) => result?.level ?? "untested";
export const practisedCount = (skills: BannerProps["skills"]) => skills.filter(skill => skill.result).length;
export const currentStep = (job: HubJob) => job.plan.find(step => step.state === "current") ?? job.plan[0];
export const minutesLeft = (job: HubJob) => job.plan.reduce((sum, step) => sum + (step.state === "done" ? 0 : step.minutes), 0);
export const daysLabel = (days: number) => (days === 1 ? "day to go" : "days to go");
export const planAction = (job: HubJob) => (job.plan.some(step => step.state === "done") ? "Continue" : "Start");
