import { useEffect, useRef, useState } from "react";

import { answerDelay, wasReceived } from "./outcomes";
import type { SiteJob } from "./site-job";
import { useTestSite, type Submission } from "./store";
import type { StoredFile } from "./useUpload";

interface QuickApplyOptions {
  /** Called when the site has nothing to show, or nothing more. */
  onQuiet?: () => void;
  /** For how long the person can still undo the application, in milliseconds. */
  undoFor?: number;
}

export interface ApplyFiles {
  resume?: StoredFile | null;
  coverLetter?: StoredFile;
  otherFiles?: StoredFile[];
}

export type ApplyStatus = "idle" | "applying" | "sent" | "error";

/** Sends the profile and its resume, and answers the way the settings say the site should. */
export function useQuickApply(
  job: SiteJob,
  site: Submission["site"],
  { onQuiet, undoFor }: QuickApplyOptions = {},
) {
  const { settings, profiles, applications, addSubmission, setApplication } = useTestSite();
  const [status, setStatus] = useState<ApplyStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Without files it sends the profile's resume. */
  const apply = (files: ApplyFiles = { resume: profiles[0].resume }) => {
    const { outcome } = settings;
    const { resume, coverLetter, otherFiles } = files;
    const appliedAt = Date.now() + answerDelay(outcome);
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
        coverLetterId: coverLetter?.id ?? null,
        coverLetterName: coverLetter?.name ?? null,
        otherFiles,
        outcome,
        undoUntil: undoFor && appliedAt + undoFor,
      });
      setApplication(job.id, { ...applications[job.id], appliedAt });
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
