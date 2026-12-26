import { sampleJobs, type AtsJob } from "../ats/jobs";

export const TALEO_JOBS = sampleJobs(2600101, "Process completed");

const SECTION = "/taleo/careersection/2";
export const LIST_PATH = `${SECTION}/jobsearch.ftl`;
export const SUBMISSIONS_PATH = `${SECTION}/mysubmissions.ftl`;
export const jobPath = (job: AtsJob) => `${SECTION}/jobdetail.ftl?job=${job.id}`;
export const applyPath = (job: AtsJob) => `${SECTION}/jobapply.ftl?job=${job.id}`;

export const findJob = (id: string | null) => TALEO_JOBS.find((job) => job.id === id);
