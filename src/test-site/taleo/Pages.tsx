import type { ReactNode } from "react";
import { Link, Navigate, useSearchParams } from "react-router";

import { Frame, SignIn } from "../ats/Frame";
import { JobText } from "../ats/JobText";
import { MyApplications } from "../ats/MyApplications";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplicationFlow } from "./ApplicationFlow";
import { applyPath, findJob, jobPath, LIST_PATH, SUBMISSIONS_PATH, TALEO_JOBS } from "./jobs";
import "./taleo.css";

function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Frame
      theme="ta-theme"
      title={title}
      brand="Brightpath Labs Career Section"
      homePath={LIST_PATH}
      links={[
        ["Job Search", LIST_PATH],
        ["My Submissions", SUBMISSIONS_PATH],
      ]}
    >
      {children}
    </Frame>
  );
}

export function TaleoSearchPage() {
  return (
    <SiteFrame title="Job Search">
      <h1>Job Search</h1>
      <div className="at-list">
        {TALEO_JOBS.filter((job) => job.state !== "closed").map((job) => (
          <div key={job.id} className="at-row">
            <div>
              <Link to={jobPath(job)}>{job.title}</Link>
              <p className="at-muted">
                {job.id} · India-{job.location}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SiteFrame>
  );
}

const REQUISITION = "requisitionDescriptionInterface";

/** The page has no job data for search engines and no heading level for the title. */
export function TaleoJobPage() {
  const [params] = useSearchParams();
  const job = findJob(params.get("job"));
  const { data } = useMarkup();

  if (!job || job.state === "closed") {
    return (
      <SiteFrame title="Job Description">
        <h1>Job Description</h1>
        <p className="at-notice is-error">This job is no longer available.</p>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame title="Job Description">
      <h1>Job Description</h1>
      <div className="ta-job" {...data({ id: REQUISITION })}>
        <div>
          <span className="ta-title" {...data({ id: `${REQUISITION}.reqTitleLinkAction.row1` })}>
            {job.title}
          </span>
          {" - "}
          <span {...data({ id: `${REQUISITION}.reqContestNumberValue.row1` })}>({job.id})</span>
        </div>
        <Link
          to={applyPath(job)}
          className="at-button"
          {...data({ id: `${REQUISITION}.UP_APPLY_ON_REQ.row1` })}
        >
          Apply Online
        </Link>
        <JobText key={job.id} job={job} />
        <p>
          <b>Primary Location</b>: India-{job.location}
        </p>
        <p>
          <b>Schedule</b>: Full-time, {job.workplace}
        </p>
      </div>
    </SiteFrame>
  );
}

/** Every step of the application has the same address. */
export function TaleoApplyPage() {
  const [params] = useSearchParams();
  const job = findJob(params.get("job"));
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  if (!job || job.state === "closed") return <Navigate to={LIST_PATH} replace />;
  return (
    <SiteFrame title="Apply Online">
      {signedIn ? <ApplicationFlow key={job.id} job={job} /> : <SignIn heading="Login" />}
    </SiteFrame>
  );
}

export function TaleoSubmissionsPage() {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  return (
    <SiteFrame title="My Submissions">
      {signedIn ? (
        <>
          <h1>My Submissions</h1>
          <MyApplications
            jobs={TALEO_JOBS}
            sentLabel="Completed"
            draftLabel="Draft submission"
            jobPath={jobPath}
            applyPath={applyPath}
          />
        </>
      ) : (
        <SignIn heading="Login" />
      )}
    </SiteFrame>
  );
}
