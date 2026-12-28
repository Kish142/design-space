import { Bookmark, Check, CircleCheck, ExternalLink, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { EasyApplyDialog } from "./EasyApplyDialog";
import type { TestJob } from "./jobs";
import { Logo } from "./Logo";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";

type Overlay = "form" | "limit" | null;

export function JobDetail({ job }: { job: TestJob }) {
  const { cx, data } = useMarkup();
  const { appliedAt, draft } = useApplication(job);
  const saved = useTestSite((state) => state.savedJobs.includes(job.id));
  const toggleSaved = useTestSite((state) => state.toggleSaved);
  const setApplication = useTestSite((state) => state.setApplication);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [askIfApplied, setAskIfApplied] = useState(false);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const applyLabel = draft ? "Continue applying" : "Easy Apply";

  return (
    <article className={cx("ln-panel ln-job", "jobs-details")} {...data({ "data-job-id": job.id })}>
      <div className={cx("ln-job__top", "job-details-jobs-unified-top-card__container--two-pane")}>
        <div className={cx("ln-job__company", "job-details-jobs-unified-top-card__company-name")}>
          <Logo job={job} size={32} />
          <a href="#company" onClick={(event) => event.preventDefault()}>
            {job.company}
          </a>
        </div>
        <h1 className={cx("ln-job__title", "job-details-jobs-unified-top-card__job-title")}>
          <Link to={`/linkedin/jobs/view/${job.id}/`}>{job.title}</Link>
        </h1>
        <div
          className={cx(
            "ln-muted",
            "job-details-jobs-unified-top-card__primary-description-container",
          )}
        >
          {job.location} · {job.posted} · {job.applicants}
        </div>
        <div className={cx("ln-tags", "job-details-fit-level-preferences")}>
          {job.salary && <span>{job.salary}</span>}
          <span>
            <Check size={14} aria-hidden /> {job.workplace}
          </span>
          <span>
            <Check size={14} aria-hidden /> Full-time
          </span>
        </div>

        {appliedAt && (
          <div className={cx("ln-feedback is-success", "artdeco-inline-feedback--success")}>
            <CircleCheck size={18} aria-hidden />
            <span className={cx("", "artdeco-inline-feedback__message")}>
              Applied {timeAgo(appliedAt)}
            </span>
          </div>
        )}
        {!appliedAt && job.state === "closed" && (
          <div className={cx("ln-feedback is-error", "artdeco-inline-feedback--error")}>
            <Info size={18} aria-hidden />
            <span className={cx("", "artdeco-inline-feedback__message")}>
              No longer accepting applications
            </span>
          </div>
        )}

        <div className={cx("ln-actions", "jobs-s-apply")}>
          {!appliedAt && job.state !== "closed" && job.apply === "easy" && (
            <button
              type="button"
              className={cx("ln-button is-primary", "jobs-apply-button artdeco-button--primary")}
              aria-label={`${applyLabel} to ${job.title} at ${job.company}`}
              {...data({ "data-job-id": job.id })}
              onClick={() => setOverlay(job.state === "limit" ? "limit" : "form")}
            >
              {applyLabel}
            </button>
          )}
          {!appliedAt && job.state !== "closed" && job.apply === "external" && (
            <a
              className={cx("ln-button is-primary", "jobs-apply-button artdeco-button--primary")}
              aria-label={`Apply to ${job.title} on company website`}
              href={`/test-site${job.applyPath ?? `/careers/jobs/${job.id}`}?source=test-jobs`}
              target="_blank"
              rel="noreferrer"
              onClick={() => setAskIfApplied(true)}
            >
              Apply <ExternalLink size={16} aria-hidden />
            </a>
          )}
          <button
            type="button"
            className={cx("ln-button", "jobs-save-button")}
            aria-pressed={saved}
            onClick={() => toggleSaved(job.id)}
          >
            <Bookmark size={16} aria-hidden fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </button>
        </div>

        {askIfApplied && !appliedAt && (
          <div className="ln-ask" role="group" aria-label="Did you apply?">
            <p>
              <strong>Did you apply?</strong>
              <br />
              Let us know, and we’ll help you track your application.
            </p>
            <button
              type="button"
              className="ln-button"
              onClick={() => {
                setApplication(job.id, { appliedAt: Date.now() });
                setAskIfApplied(false);
              }}
            >
              Yes
            </button>
            <button type="button" className="ln-button" onClick={() => setAskIfApplied(false)}>
              No
            </button>
          </div>
        )}
      </div>

      <JobDescription job={job} />

      {overlay === "form" && (
        <EasyApplyDialog
          job={job}
          draft={draft}
          onClose={() => setOverlay(null)}
          onToast={() => setToast(true)}
        />
      )}
      {overlay === "limit" &&
        createPortal(
          <div className="ln-overlay">
            <div
              className={cx("ln-dialog is-small", "artdeco-modal")}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="limit-title"
            >
              <div className="ln-dialog__body">
                <h2 id="limit-title">You’ve reached today’s Easy Apply limit</h2>
                <p>
                  We limit daily applications to help employers review every one. Save this job and
                  apply tomorrow.
                </p>
              </div>
              <footer className="ln-dialog__foot">
                <button
                  type="button"
                  autoFocus
                  className="ln-button is-primary"
                  onClick={() => setOverlay(null)}
                >
                  Got it
                </button>
              </footer>
            </div>
          </div>,
          document.body,
        )}
      {toast &&
        createPortal(
          <div className={cx("ln-toast", "artdeco-toast-item")} role="status">
            <CircleCheck size={20} aria-hidden /> Application submitted
          </div>,
          document.body,
        )}
    </article>
  );
}

function JobDescription({ job }: { job: TestJob }) {
  const { cx } = useMarkup();
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay ?? 500);
    return () => window.clearTimeout(timer);
  }, [job.descriptionDelay]);

  return (
    <section className={cx("ln-description", "jobs-description")} aria-busy={!loaded}>
      <h2>About the job</h2>
      {loaded ? (
        <>
          <div
            id="job-details"
            className={cx(
              `ln-description__text ${expanded ? "" : "is-clamped"}`,
              "jobs-description__content jobs-box__html-content",
            )}
          >
            <p>{job.about}</p>
            <h3>What you will do</h3>
            <ul>
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>What we are looking for</h3>
            <ul>
              {job.requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="ln-link"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "See less" : "See more"}
          </button>
        </>
      ) : (
        <div className="ln-skeleton" aria-label="Loading job description">
          <span />
          <span />
          <span />
        </div>
      )}
    </section>
  );
}
