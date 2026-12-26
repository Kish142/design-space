import { useTestSite, type Application } from "../shared/store";
import type { TestJob } from "./jobs";

const DAY = 86_400_000;

function startingApplication(job: TestJob): Application {
  if (job.state === "applied") return { appliedAt: Date.now() - 3 * DAY };
  if (job.state === "draft") {
    return { draft: { screen: 1, values: { phone: "9000000000" }, resumeId: null } };
  }
  return {};
}

/** What the site knows about this job, with an application counted only once it is processed. */
export function readApplication(job: TestJob, stored: Application | undefined): Application {
  const application = stored ?? startingApplication(job);
  return application.appliedAt && application.appliedAt > Date.now() ? {} : application;
}

export function useApplication(job: TestJob): Application {
  return readApplication(
    job,
    useTestSite((state) => state.applications[job.id]),
  );
}
