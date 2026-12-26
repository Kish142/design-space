import { CircleCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useTestSite, type Draft, type StoredResume } from "../shared/store";
import { receiveFile, type UploadResult } from "../shared/upload";
import { FormSurface } from "./FormSurface";
import { FormSections } from "./FormSections";
import { findErrors, startingValues } from "./form-fields";
import type { TestJob } from "./jobs";
import { useMarkup } from "./useMarkup";

export type UploadField = "resume" | "cover-letter";
export type UploadState = "idle" | "uploading" | { error: string };

interface EasyApplyDialogProps {
  job: TestJob;
  draft: Draft | undefined;
  onClose: () => void;
  onToast: () => void;
}

type Phase = "form" | "submitting" | "sent" | "leaving";

export function EasyApplyDialog({ job, draft, onClose, onToast }: EasyApplyDialogProps) {
  const { cx, data } = useMarkup();
  const { settings, resumes, addResume, addSubmission, setApplication } = useTestSite();
  // The form keeps the structure it opened with, so changing the setting never drops answers.
  const [structure] = useState(settings.structure);

  const [phase, setPhase] = useState<Phase>("form");
  const [screen, setScreen] = useState(draft?.screen ?? 0);
  const [ready, setReady] = useState(settings.steps === "instant");
  const [values, setValues] = useState(() => ({ ...startingValues(job), ...draft?.values }));
  const [resumeId, setResumeId] = useState(draft?.resumeId ?? resumes[0]?.id ?? null);
  const [coverLetter, setCoverLetter] = useState<StoredResume | null>(null);
  const [uploads, setUploads] = useState<Record<UploadField, UploadState>>({
    resume: "idle",
    "cover-letter": "idle",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState(false);
  const openRef = useRef(true);
  const submitTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    openRef.current = true;
    return () => {
      openRef.current = false;
      window.clearTimeout(submitTimer.current);
    };
  }, []);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, [ready, screen]);

  const resume = resumes.find((item) => item.id === resumeId) ?? null;
  const sections = job.screens[screen];
  const isLast = screen === job.screens.length - 1;
  const nextIsReview = job.screens[screen + 1]?.includes("review");
  const uploading = Object.values(uploads).includes("uploading");

  const goTo = (next: number) => {
    setErrors({});
    setSubmitError(false);
    setReady(settings.steps === "instant");
    setScreen(next);
  };

  const upload = async (field: UploadField, file: File) => {
    const setState = (state: UploadState) =>
      setUploads((current) => ({ ...current, [field]: state }));
    if (settings.upload !== "ignored") setState("uploading");

    let result: UploadResult;
    try {
      result = await receiveFile(file);
    } catch {
      result = { status: "failed", message: "Your file couldn’t be uploaded. Please try again." };
    }
    if (!openRef.current || result.status === "ignored") return;
    if (result.status === "failed") {
      setState({ error: result.message });
      return;
    }

    const stored = { id: result.id, name: result.name, size: result.size, usedAt: Date.now() };
    setState("idle");
    setErrors({});
    if (field === "resume") {
      addResume(stored);
      setResumeId(stored.id);
    } else {
      setCoverLetter(stored);
    }
  };

  const submit = () => {
    const usesResume = job.screens.flat().includes("resume");
    const { outcome } = settings;
    setSubmitError(false);
    setPhase("submitting");

    const received = outcome !== "error" && outcome !== "hang";
    if (received) {
      addSubmission({
        id: crypto.randomUUID(),
        at: Date.now(),
        jobId: job.id,
        title: job.title,
        company: job.company,
        site: "Job page",
        resumeId: usesResume ? (resume?.id ?? null) : null,
        resumeName: usesResume ? (resume?.name ?? null) : null,
        coverLetterId: coverLetter?.id ?? null,
        coverLetterName: coverLetter?.name ?? null,
        outcome,
      });
    }
    // Stored before the wait, so a tab closed during a slow answer still counts as applied later.
    if (outcome === "slow") setApplication(job.id, { appliedAt: Date.now() + 6000 });
    if (outcome === "hang") return;

    submitTimer.current = window.setTimeout(
      () => {
        if (outcome === "error") {
          setSubmitError(true);
          setPhase("form");
          return;
        }
        if (outcome === "no-message") {
          setApplication(job.id, {});
          onClose();
          return;
        }
        setApplication(job.id, { appliedAt: Date.now() });
        if (outcome === "toast") {
          onToast();
          onClose();
        } else {
          setPhase("sent");
        }
      },
      outcome === "slow" ? 6000 : 900,
    );
  };

  const next = () => {
    const found = findErrors(sections, values, resume !== null);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (isLast) submit();
    else goTo(screen + 1);
  };

  const close = () => {
    if (phase === "form") setPhase("leaving");
    else if (phase === "leaving") setPhase("form");
    else onClose();
  };

  const leave = (save: boolean) => {
    setApplication(job.id, save ? { draft: { screen, values, resumeId } } : {});
    onClose();
  };

  const primaryLabel = isLast ? "Submit application" : nextIsReview ? "Review" : "Next";
  const primaryAria = isLast
    ? "Submit application"
    : nextIsReview
      ? "Review your application"
      : "Continue to next step";

  return (
    <FormSurface structure={structure} onEscape={close}>
      <div className={cx("ln-overlay", "artdeco-modal-overlay")}>
        <div
          className={cx("ln-dialog", "artdeco-modal jobs-easy-apply-modal")}
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-title"
          hidden={phase === "leaving"}
        >
          <header className="ln-dialog__head">
            <h2 id="apply-title">
              {phase === "sent" ? "Application sent" : `Apply to ${job.company}`}
            </h2>
            <button
              type="button"
              autoFocus
              className={cx("ln-icon-button", "artdeco-modal__dismiss")}
              aria-label="Dismiss"
              {...data({ "data-test-modal-close-btn": "" })}
              onClick={close}
            >
              <X size={22} aria-hidden />
            </button>
          </header>

          {phase === "sent" ? (
            <>
              <div className={cx("ln-dialog__body ln-sent", "jpac-modal-content")} role="status">
                <CircleCheck size={44} aria-hidden />
                <h3 className={cx("", "jpac-modal-header")}>
                  Your application was sent to {job.company}!
                </h3>
                <p>You can keep track of your application in the “Applied” tab of My Jobs.</p>
              </div>
              <footer className="ln-dialog__foot">
                <button type="button" className="ln-button is-primary" onClick={onClose}>
                  Done
                </button>
              </footer>
            </>
          ) : (
            <form
              noValidate
              className="ln-dialog__form"
              onSubmit={(event) => {
                event.preventDefault();
                next();
              }}
            >
              <div className="ln-progress">
                <progress
                  max={100}
                  value={Math.round((screen / job.screens.length) * 100)}
                  aria-label="Application progress"
                />
                <span>{Math.round((screen / job.screens.length) * 100)}%</span>
              </div>
              <div className={cx("ln-dialog__body", "jobs-easy-apply-content")}>
                {ready ? (
                  <FormSections
                    job={job}
                    sections={sections}
                    values={values}
                    errors={errors}
                    resumes={resumes}
                    resume={resume}
                    coverLetter={coverLetter}
                    uploads={uploads}
                    onValue={(name, value) => setValues({ ...values, [name]: value })}
                    onSelectResume={setResumeId}
                    onUpload={upload}
                    onEdit={goTo}
                  />
                ) : (
                  <div className="ln-skeleton" aria-label="Loading">
                    <span />
                    <span />
                    <span />
                  </div>
                )}
                {submitError && (
                  <p
                    className={cx("ln-field-error", "artdeco-inline-feedback--error")}
                    role="alert"
                  >
                    Something went wrong and your application wasn’t sent. Please try again.
                  </p>
                )}
              </div>
              <footer className="ln-dialog__foot">
                {screen > 0 && (
                  <button
                    type="button"
                    className="ln-button is-quiet"
                    aria-label="Back to previous step"
                    disabled={phase === "submitting"}
                    onClick={() => goTo(screen - 1)}
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className={cx("ln-button is-primary", "artdeco-button--primary")}
                  aria-label={primaryAria}
                  disabled={!ready || uploading || phase === "submitting"}
                  {...(isLast ? {} : data({ "data-easy-apply-next-button": "" }))}
                >
                  {phase === "submitting" ? "Submitting…" : primaryLabel}
                </button>
              </footer>
            </form>
          )}
        </div>

        {phase === "leaving" && (
          <div
            className={cx("ln-dialog is-small", "artdeco-modal")}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="leave-title"
            {...data({ "data-test-modal-id": "data-test-easy-apply-discard-confirmation" })}
          >
            <header className="ln-dialog__head">
              <h2 id="leave-title">Save this application?</h2>
              <button type="button" className="ln-icon-button" aria-label="Dismiss" onClick={close}>
                <X size={22} aria-hidden />
              </button>
            </header>
            <div className="ln-dialog__body">
              <p>Save to return to this application later.</p>
            </div>
            <footer className="ln-dialog__foot">
              <button type="button" className="ln-button" onClick={() => leave(false)}>
                Discard
              </button>
              <button
                type="button"
                autoFocus
                className="ln-button is-primary"
                onClick={() => leave(true)}
              >
                Save
              </button>
            </footer>
          </div>
        )}
      </div>
    </FormSurface>
  );
}
