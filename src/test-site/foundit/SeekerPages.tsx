import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";

import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { FOUNDIT_JOBS, jobPath } from "./jobs";
import { ProfileResume } from "./ProfileResume";
import { SiteFrame } from "./SiteFrame";

/** Pages of the account, which send a signed-out visitor to the login page. */
function SeekerPage({ title, children }: { title: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const signedOut = useTestSite((state) => state.settings.session === "signed-out");
  if (signedOut) {
    return (
      <Navigate to={`/foundit/rio/login?return_url=${encodeURIComponent(pathname)}`} replace />
    );
  }
  return (
    <SiteFrame title={title}>
      <main className="fi-narrow">
        <section className="fi-box">{children}</section>
      </main>
    </SiteFrame>
  );
}

export function FounditProfilePage() {
  return (
    <SeekerPage title="My Profile">
      <h1>Test Candidate</h1>
      <p>Front end developer, 4 years of experience, Bengaluru</p>
      <h2>Resume</h2>
      <ProfileResume />
    </SeekerPage>
  );
}

export function FounditAppliedPage() {
  const applications = useTestSite((state) => state.applications);
  const applied = FOUNDIT_JOBS.map((job) => ({
    job,
    at: readApplication(job, applications[job.id]).appliedAt,
  })).filter(({ at }) => at);

  return (
    <SeekerPage title="Applied Jobs">
      <h1>Applied jobs</h1>
      <ul className="fi-others">
        {applied.map(({ job, at }) => (
          <li key={job.id}>
            <span>
              <Link to={jobPath(job)}>{job.title}</Link>
              <br />
              {job.company}, {job.location}
            </span>
            <span className="fi-muted">
              Application Sent {at && new Date(at).toLocaleDateString()}
            </span>
          </li>
        ))}
      </ul>
    </SeekerPage>
  );
}
