import { useSearchParams } from "react-router";

import { useParentSettings } from "../shared/embed-bridge";
import { ApplicationForm } from "./ApplicationForm";
import "./greenhouse.css";
import { findGreenhouseJob } from "./jobs";

/** The page inside the iframe. It has the form but not the job description. */
export function EmbeddedFormPage() {
  const [params] = useSearchParams();
  const ready = useParentSettings();
  const job = findGreenhouseJob(params.get("token"));

  if (!job) return <main className="gh-page">This job is no longer open.</main>;
  return (
    <main className="gh-page is-embedded">
      {ready && (
        <ApplicationForm
          job={job}
          confirmationPath={`/greenhouse/embed/job_app/confirmation?for=${job.board}&token=${job.id}`}
        />
      )}
    </main>
  );
}
