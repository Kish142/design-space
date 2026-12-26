import { useEffect, useReducer } from "react";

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
  const stored = useTestSite((state) => state.applications[job.id]);
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const appliedAt = stored?.appliedAt;

  // Shows the job as applied once it is processed, also in tabs other than the form's.
  useEffect(() => {
    const wait = (appliedAt ?? 0) - Date.now();
    if (wait <= 0) return;
    const timer = window.setTimeout(redraw, wait + 1);
    return () => window.clearTimeout(timer);
  }, [appliedAt]);

  return readApplication(job, stored);
}
