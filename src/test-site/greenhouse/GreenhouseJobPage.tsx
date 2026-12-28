import { MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, Navigate, useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplicationForm } from "./ApplicationForm";
import "./greenhouse.css";
import { findGreenhouseJob, type GreenhouseJob } from "./jobs";

export function GreenhouseJobPage() {
  const { board, jobId } = useParams();
  const { cx } = useMarkup();
  const showData = useTestSite((state) => state.settings.markup === "classic");
  const formRef = useRef<HTMLDivElement>(null);
  const job = findGreenhouseJob(jobId);

  useEffect(() => {
    if (job) document.title = `Job Application for ${job.title} at ${job.company}`;
  }, [job]);

  if (!job || job.board !== board)
    return <Navigate to={`/greenhouse/${board}?error=true`} replace />;

  return (
    <main className={cx("gh-page", "job-post-container")}>
      {showData && <JobData job={job} />}
      <Link to={`/greenhouse/${job.board}`} className="gh-back">
        ← Back to jobs
      </Link>
      <div className={cx("gh-head", "job__header")}>
        <div className={cx("", "job__title")}>
          <h1 className={cx("", "section-header section-header--large font-primary")}>
            {job.title}
          </h1>
          <div className={cx("gh-location", "job__location")}>
            <MapPin size={16} aria-hidden />
            <div>{job.location}</div>
          </div>
        </div>
        <button
          type="button"
          aria-label="Apply"
          className={cx("gh-button", "btn btn--pill")}
          onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}
        >
          Apply
        </button>
      </div>
      <JobText job={job} />
      <div ref={formRef}>
        <ApplicationForm
          key={job.id}
          job={job}
          confirmationPath={`/greenhouse/${job.board}/jobs/${job.id}/confirmation`}
        />
      </div>
    </main>
  );
}

export function JobText({ job }: { job: GreenhouseJob }) {
  const { cx } = useMarkup();
  return (
    <div className={cx("gh-text", "job__description body")}>
      <p>{job.about}</p>
      {job.responsibilities.length > 0 && (
        <>
          <h2>What you’ll do</h2>
          <ul>
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}
      {job.requirements.length > 0 && (
        <>
          <h2>What you’ll bring</h2>
          <ul>
            {job.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
