import { useEffect, useRef, useState } from "react";

import { answerDelay, wasReceived } from "./outcomes";
import type { SiteJob } from "./site-job";
import { useTestSite, type Submission } from "./store";

export type ApplyStatus = "idle" | "applying" | "sent" | "error";

/** Sends the profile and its resume, and answers the way the settings say the site should. */
export function useQuickApply(
  job: SiteJob,
  site: Submission["site"],
  /** Called when the site has nothing to show, or nothing more. */
  onQuiet?: () => void,
) {
  const { settings, profiles, addSubmission, setApplication } = useTestSite();
  const [status, setStatus] = useState<ApplyStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const apply = () => {
    const { outcome } = settings;
    const { resume } = profiles[0];
    setStatus("applying");
    if (wasReceived(outcome)) {
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site,
        resumeId: resume?.id ?? null,
        resumeName: resume?.name ?? null,
        coverLetterId: null,
        coverLetterName: null,
        outcome,
      });
      setApplication(job.id, { appliedAt: Date.now() + answerDelay(outcome) });
    }
    if (outcome === "hang") return;

    timer.current = window.setTimeout(() => {
      if (outcome === "error") return setStatus("error");
      if (outcome === "no-message") {
        setStatus("idle");
        onQuiet?.();
        return;
      }
      setStatus("sent");
      if (outcome === "toast") {
        timer.current = window.setTimeout(() => {
          setStatus("idle");
          onQuiet?.();
        }, 4000);
      }
    }, answerDelay(outcome));
  };

  return { status, apply };
}
