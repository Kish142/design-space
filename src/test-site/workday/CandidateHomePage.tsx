import { Link, useParams } from "react-router";

import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { jobPath, WORKDAY_JOBS } from "./jobs";
import { SignIn } from "./SignIn";
import { PageNotFound, SiteFrame } from "./SiteFrame";

export function CandidateHomePage() {
  const { tenant } = useParams();
  const { data } = useMarkup();
  const { settings, applications } = useTestSite();
  const jobs = WORKDAY_JOBS.filter((job) => job.tenant === tenant);
  if (!tenant || jobs.length === 0) return <PageNotFound />;

  const rows = jobs
    .map((job) => ({ job, ...readApplication(job, applications[job.id]) }))
    .filter(({ appliedAt, draft }) => appliedAt || draft);
  return (
    <SiteFrame title="Candidate Home" tenant={tenant}>
      <main className="wd-content" {...data({ "data-automation-id": "candidateHomePage" })}>
        {settings.session === "signed-out" ? (
          <SignIn />
        ) : (
          <>
            <h2>Candidate Home</h2>
            <h3>My Applications</h3>
            {rows.length === 0 && <p>You have no applications.</p>}
            <ul className="wd-jobs">
              {rows.map(({ job, appliedAt }) => (
                <li key={job.id} {...data({ "data-automation-id": "applicationRow" })}>
                  <h4>
                    <Link to={jobPath(job)}>{job.title}</Link>
                  </h4>
                  <p className="wd-muted">{job.id}</p>
                  <p {...data({ "data-automation-id": "applicationStatus" })}>
                    {appliedAt
                      ? `Application Submitted · ${new Date(appliedAt).toLocaleDateString()}`
                      : "Not Submitted"}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </SiteFrame>
  );
}
