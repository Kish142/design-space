import { useState } from "react";
import { Link } from "react-router";

import { timeAgo } from "../shared/format";
import { useApplication } from "../shared/useApplication";
import { jobPath, WELLFOUND_JOBS, type WellfoundJob } from "./jobs";
import { AccountPage } from "./SiteFrame";
import { useUndo } from "./useWellfoundApply";

export function ApplicationsPage() {
  const [tab, setTab] = useState("Ongoing");
  return (
    <AccountPage title="Applied">
      <h1>Applications</h1>
      <div className="wf-actions" role="group" aria-label="Show">
        {["Ongoing", "Archived"].map((name) => (
          <button
            key={name}
            type="button"
            className="wf-tab"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="wf-applications">
        {WELLFOUND_JOBS.filter(
          (job) => (job.status === "Not Accepted") === (tab === "Archived"),
        ).map((job) => (
          <ApplicationRow key={job.id} job={job} />
        ))}
      </div>
    </AccountPage>
  );
}

function ApplicationRow({ job }: { job: WellfoundJob }) {
  const { appliedAt } = useApplication(job);
  const { secondsLeft, undo } = useUndo(job);
  if (!appliedAt) return null;

  return (
    <div className="wf-row">
      <div>
        <Link to={jobPath(job)}>{job.title}</Link>
        <p className="wf-muted">
          {job.company} • {timeAgo(appliedAt)}
        </p>
      </div>
      <span>{secondsLeft > 0 ? "Scheduled" : (job.status ?? "Pending")}</span>
      {secondsLeft > 0 && (
        <button type="button" className="wf-button is-plain" onClick={undo}>
          Undo
        </button>
      )}
    </div>
  );
}
