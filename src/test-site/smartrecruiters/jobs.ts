import { sampleJobs, slug, type AtsJob } from "../ats/jobs";

export const SMARTRECRUITERS_JOBS = sampleJobs(
  743999101,
  "Your application was successfully submitted.",
);

export const LIST_PATH = "/smartrecruiters/BrightpathLabs";
export const jobPath = (job: AtsJob) => `${LIST_PATH}/${job.id}-${slug(job.title)}`;

/** The form knows the job by another ID than the job page does. */
const PUBLICATION_END = "-5b1e-4f0d-9a52-0c1d2e3f4a5b";
export const applyPath = (job: AtsJob) =>
  `/smartrecruiters/oneclick-ui/company/BrightpathLabs/publication/${job.id}${PUBLICATION_END}`;

/** Finds a job by the number its name or publication ID starts with. */
export const findJob = (name = "") =>
  SMARTRECRUITERS_JOBS.find((job) => job.id === name.split("-")[0]);
