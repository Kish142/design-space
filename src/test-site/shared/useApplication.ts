import { useTestSite, type Application } from "./store";
import type { SiteJob } from "./site-job";

const DAY = 86_400_000;

function startingApplication(job: SiteJob): Application {
  if (job.state === "applied") return { appliedAt: Date.now() - 3 * DAY };
  if (job.state === "draft") {
    return { draft: { screen: 1, values: { phone: "9000000000" }, resumeId: null } };
  }
  return {};
}

/** What the site knows about this job, with an application counted only once it is processed. */
export function readApplication(job: SiteJob, stored: Application | undefined): Application {
  const application = stored ?? startingApplication(job);
  return application.appliedAt && application.appliedAt > Date.now() ? {} : application;
}

export function useApplication(job: SiteJob): Application {
  return readApplication(
    job,
    useTestSite((state) => state.applications[job.id]),
  );
}
