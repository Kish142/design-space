import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite, type SiteProfile } from "../shared/store";
import type { NaukriJob } from "./jobs";

/** The result codes the site puts in the address of its confirmation page. */
export const RESULT = { applied: 200, alreadyApplied: 409001, needsAnswers: 406 } as const;

type ApplyStatus = "idle" | "applying" | "applied" | "error" | "limit";

/** Sends the profile to one or more jobs, and answers the way the settings say the site should. */
export function useDirectApply() {
  const navigate = useNavigate();
  const { settings, addSubmission, setApplication } = useTestSite();
  const [status, setStatus] = useState<ApplyStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (status !== "applied") return;
    const hide = window.setTimeout(() => setStatus("idle"), 4000);
    return () => window.clearTimeout(hide);
  }, [status]);

  const apply = (jobs: NaukriJob[], profile: SiteProfile, together = false) => {
    if (settings.account === "limit") return setStatus("limit");
    if (settings.account === "limit-silent") return;

    const { outcome } = settings;
    const results = jobs.map((job) => {
      if (job.state === "applied-elsewhere") return { job, code: RESULT.alreadyApplied };
      if (together && job.questions) return { job, code: RESULT.needsAnswers };
      return { job, code: RESULT.applied };
    });
    const accepted = results.filter(({ code }) => code === RESULT.applied).map(({ job }) => job);
    const delay = answerDelay(outcome);
    setStatus("applying");

    if (wasReceived(outcome)) {
      for (const job of accepted) {
        addSubmission({
          id: crypto.randomUUID(),
          at: Date.now(),
          jobId: job.id,
          title: job.title,
          company: job.company,
          site: "Naukri-style",
          resumeId: profile.resume?.id ?? null,
          resumeName: profile.resume?.name ?? null,
          coverLetterId: null,
          coverLetterName: null,
          outcome,
        });
        // Counts from the moment the site answers, even if this tab is closed before then.
        if (outcome !== "no-message") {
          setApplication(job.id, { appliedAt: Date.now() + delay });
        }
      }
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (outcome === "error") return setStatus("error");
      if (outcome === "no-message") return setStatus("idle");
      if (outcome === "toast") return setStatus("applied");
      const query = new URLSearchParams({
        strJobsarr: JSON.stringify(jobs.map((job) => job.id)),
        applytype: together ? "multiple" : "single",
        multiApplyResp: JSON.stringify(
          Object.fromEntries(results.map(({ job, code }) => [job.id, code])),
        ),
      });
      navigate(`/naukri/myapply/saveApply?${query}`);
    }, delay);
  };

  return { status, apply };
}
