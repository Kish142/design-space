import { useEffect } from "react";
import { Link, useParams } from "react-router";

import { JobDetail } from "./JobDetail";
import { findJob } from "./jobs";
import "./linkedin.css";
import { SiteHeader } from "./SiteHeader";

export function JobViewPage() {
  const job = findJob(useParams().jobId);

  useEffect(() => {
    document.title = job
      ? `${job.title} | ${job.company} | Test Jobs`
      : "Job not found | Test Jobs";
  }, [job]);

  return (
    <div className="ln-page">
      <SiteHeader />
      <main className="ln-view-layout">
        {job ? (
          <JobDetail key={job.id} job={job} />
        ) : (
          <div className="ln-panel ln-empty">
            <h1>This job is no longer available</h1>
            <Link to="/linkedin/jobs/search">See other jobs</Link>
          </div>
        )}
      </main>
    </div>
  );
}
