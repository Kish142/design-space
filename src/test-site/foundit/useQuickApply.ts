import { useEffect, useRef, useState } from "react";

import { answerDelay, wasReceived } from "../shared/outcomes";
import { useTestSite } from "../shared/store";
import type { FounditJob } from "./jobs";

export type ApplyStatus = "idle" | "applying" | "sent" | "error";

/** Sends the profile and its resume, and answers the way the settings say the site should. */
export function useQuickApply(job: FounditJob) {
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
        site: "Foundit-style",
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
      if (outcome === "no-message") return setStatus("idle");
      setStatus("sent");
      if (outcome === "toast") {
        timer.current = window.setTimeout(() => setStatus("idle"), 4000);
      }
    }, answerDelay(outcome));
  };

  return { status, apply };
}
