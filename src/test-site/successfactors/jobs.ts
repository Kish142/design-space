import { sampleJobs, type AtsJob } from "../ats/jobs";

export const SUCCESSFACTORS_JOBS = sampleJobs(
  1200101,
  "Your application has been sent. Thank you!",
);

export const LIST_PATH = "/successfactors/search";
export const APPLIED_PATH = "/successfactors/portalcareer";

export const jobPath = (job: AtsJob) =>
  `/successfactors/job/${job.location}-${job.title.replaceAll(" ", "-")}/${job.id}/`;

/** Where Apply now leads. It passes the visitor on to the form, on another address. */
export const redirectPath = (job: AtsJob) => `/successfactors/talentcommunity/apply/${job.id}/`;

/** The form's pages know the job by a number of their own. */
export const requisitionId = (job: AtsJob) => String(Number(job.id) - 1_195_000);
export const applyPath = (job: AtsJob) =>
  `/successfactors/career?company=brightpath&career_ns=job_application&career_job_req_id=${requisitionId(job)}`;

export const findJob = (id: string | undefined) => SUCCESSFACTORS_JOBS.find((job) => job.id === id);
export const findRequisition = (id: string | null) =>
  SUCCESSFACTORS_JOBS.find((job) => requisitionId(job) === id);
