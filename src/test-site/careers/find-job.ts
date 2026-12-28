import { FOUNDIT_JOBS } from "../foundit/jobs";
import { INDEED_JOBS } from "../indeed/jobs";
import { JOBS } from "../linkedin/jobs";
import { NAUKRI_JOBS } from "../naukri/jobs";
import type { SiteJob } from "../shared/site-job";
import { WELLFOUND_JOBS } from "../wellfound/jobs";

export const findJob = (id: string | undefined): SiteJob | undefined =>
  [...JOBS, ...NAUKRI_JOBS, ...INDEED_JOBS, ...FOUNDIT_JOBS, ...WELLFOUND_JOBS].find(
    (job) => job.id === id,
  );
