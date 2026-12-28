import { Link } from "react-router";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { listingPath, NAUKRI_JOBS } from "./jobs";
import { SiteFrame } from "./SiteFrame";

export function AppliedPage() {
  const applications = useTestSite((state) => state.applications);
  const applied = NAUKRI_JOBS.flatMap((job) => {
    const { appliedAt } = readApplication(job, applications[job.id]);
    return appliedAt ? [{ job, appliedAt }] : [];
  }).sort((a, b) => b.appliedAt - a.appliedAt);

  return (
    <SiteFrame title="Application status | testjobs.in">
      <main className="nk-narrow">
        <h1 className="nk-list-title">Application status</h1>
        {applied.map(({ job, appliedAt }) => (
          <article key={job.id} className="nk-box">
            <Link to={listingPath(job)}>
              <strong>{job.title}</strong>
            </Link>
            <div>{job.company}</div>
            <div className="nk-muted">Applied {timeAgo(appliedAt)}</div>
          </article>
        ))}
        {applied.length === 0 && <p className="nk-box">You haven’t applied to any jobs yet.</p>}
      </main>
    </SiteFrame>
  );
}
