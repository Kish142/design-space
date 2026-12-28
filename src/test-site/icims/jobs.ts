import { sampleJobs, slug, type AtsJob } from "../ats/jobs";

export const ICIMS_JOBS = sampleJobs(10101, "Your application was submitted successfully.");

export type View = "job" | "login" | "candidate" | "questions";

export const LIST_PATH = "/icims/jobs/search";
export const DASHBOARD_PATH = "/icims/jobs/dashboard";
export const viewPath = (job: AtsJob, view: View) =>
  `/icims/jobs/${job.id}/${slug(job.title)}/${view}`;
export const jobPath = (job: AtsJob) => viewPath(job, "job");

/** The same page as the frame loads it, without the company's header. */
export const inFrame = (path: string) => `${path}?in_iframe=1`;

export const findJob = (id: string | undefined) => ICIMS_JOBS.find((job) => job.id === id);
