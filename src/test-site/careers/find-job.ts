import { JOBS } from "../linkedin/jobs";
import { NAUKRI_JOBS } from "../naukri/jobs";
import type { SiteJob } from "../shared/site-job";

export const findJob = (id: string | undefined): SiteJob | undefined =>
  [...JOBS, ...NAUKRI_JOBS].find((job) => job.id === id);
