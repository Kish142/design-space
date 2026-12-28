import { useState } from "react";
import { Link } from "react-router";

import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { canApplyTogether, listingPath, NAUKRI_JOBS } from "./jobs";
import { SiteFrame } from "./SiteFrame";
import { useDirectApply } from "./useDirectApply";

const MAX_TOGETHER = 5;

export function RecommendedPage() {
  const { cx, data } = useMarkup();
  const { applications, profiles } = useTestSite();
  const { status, apply } = useDirectApply();
  const [selected, setSelected] = useState<string[]>([]);

  const jobs = NAUKRI_JOBS.filter(
    (job) => canApplyTogether(job) && !readApplication(job, applications[job.id]).appliedAt,
  );
  const chosen = jobs.filter((job) => selected.includes(job.id));
  const full = chosen.length >= MAX_TOGETHER;

  return (
    <SiteFrame title="Recommended jobs | testjobs.in">
      <main className="nk-narrow">
        <h1 className="nk-list-title">Recommended jobs for you</h1>
        <div className="nk-box nk-together">
          <span>
            {full ? `You can apply to ${MAX_TOGETHER} jobs at a time` : `${chosen.length} selected`}
          </span>
          <button
            type="button"
            className={cx("nk-button", "multi-apply-button")}
            disabled={chosen.length === 0 || status === "applying"}
            onClick={() => apply(chosen, profiles[0], true)}
          >
            {status === "applying"
              ? "Applying…"
              : `Apply ${chosen.length || ""} ${chosen.length === 1 ? "job" : "jobs"}`}
          </button>
        </div>
        {status === "error" && (
          <p className="nk-notice is-error" role="alert">
            There was an error while processing your request. Please try again later.
          </p>
        )}
        {status === "limit" && (
          <p className="nk-notice is-error" role="alert">
            Your daily quota has been exhausted. Save these jobs and apply tomorrow.
          </p>
        )}
        {status === "applied" && (
          <p className={cx("nk-notice", "apply-message")} role="status">
            You have successfully applied to the selected jobs
          </p>
        )}
        {jobs.map((job) => (
          <article
            key={job.id}
            className={cx("nk-box nk-pick", "jobTuple")}
            {...data({ "data-job-id": job.id })}
          >
            <input
              type="checkbox"
              className={cx("", "tuple-check-box")}
              aria-label={`Select ${job.title}, ${job.company}`}
              checked={selected.includes(job.id)}
              disabled={full && !selected.includes(job.id)}
              onChange={() =>
                setSelected(
                  selected.includes(job.id)
                    ? selected.filter((id) => id !== job.id)
                    : [...selected, job.id],
                )
              }
            />
            <div>
              <Link to={listingPath(job)} className={cx("", "title")}>
                {job.title}
              </Link>
              <div className={cx("", "subTitle")}>{job.company}</div>
              <div className="nk-muted">
                {job.experience} · {job.location}
              </div>
            </div>
          </article>
        ))}
      </main>
    </SiteFrame>
  );
}
