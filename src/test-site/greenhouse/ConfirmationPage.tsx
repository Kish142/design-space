import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import "./greenhouse.css";
import { findGreenhouseJob } from "./jobs";

/** Shown on the job board, and inside the iframe for embedded forms. */
export function ConfirmationPage() {
  const { cx } = useMarkup();
  const { jobId } = useParams();
  const [params] = useSearchParams();
  const job = findGreenhouseJob(jobId ?? params.get("token"));

  useEffect(() => {
    document.title = job ? `Thank you for applying to ${job.company}` : "Jobs";
  }, [job]);

  if (!job) return <main className="gh-page">This job is no longer open.</main>;
  return (
    <main className="gh-page">
      <div className={cx("gh-confirmation", "confirmation")}>
        <div className={cx("", "confirmation__content")}>
          <h1>Thank you for applying.</h1>
          <p>
            Your application has been received. We will review it and contact you if your experience
            fits the job.
          </p>
          {!job.embedded && (
            <Link to={`/greenhouse/${job.board}`}>View more jobs at {job.company}</Link>
          )}
        </div>
      </div>
    </main>
  );
}
