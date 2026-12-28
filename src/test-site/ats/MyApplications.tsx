import { Link } from "react-router";

import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import type { AtsJob } from "./jobs";

interface MyApplicationsProps {
  jobs: AtsJob[];
  /** What the site calls an application that was sent. */
  sentLabel: string;
  draftLabel: string;
  jobPath: (job: AtsJob) => string;
  applyPath: (job: AtsJob) => string;
}

/** The account's applications, sent or not. */
export function MyApplications({ jobs, ...labels }: MyApplicationsProps) {
  return (
    <div className="at-list">
      {jobs.map((job) => (
        <ApplicationRow key={job.id} job={job} {...labels} />
      ))}
    </div>
  );
}

interface ApplicationRowProps extends Omit<MyApplicationsProps, "jobs"> {
  job: AtsJob;
}

function ApplicationRow({ job, sentLabel, draftLabel, jobPath, applyPath }: ApplicationRowProps) {
  const { appliedAt, draft, withdrawn } = useApplication(job);
  const setApplication = useTestSite((state) => state.setApplication);
  if (!appliedAt && !draft && !withdrawn) return null;

  return (
    <div className="at-row">
      <div>
        <Link to={jobPath(job)}>{job.title}</Link>
        <p className="at-muted">Job {job.id}</p>
      </div>
      <span>
        {appliedAt
          ? `${sentLabel} ${new Date(appliedAt).toLocaleDateString()}`
          : withdrawn
            ? "Withdrawn"
            : draftLabel}
      </span>
      {appliedAt ? (
        <button
          type="button"
          className="at-button is-plain"
          onClick={() => setApplication(job.id, { withdrawn: true })}
        >
          Withdraw
        </button>
      ) : (
        draft && (
          <Link to={applyPath(job)} className="at-button is-plain">
            Continue application
          </Link>
        )
      )}
    </div>
  );
}
