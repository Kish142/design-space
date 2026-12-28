import { Link, useParams } from "react-router";

import { SignIn } from "../ats/Frame";
import { JobText } from "../ats/JobText";
import type { AtsJob } from "../ats/jobs";
import { MyApplications } from "../ats/MyApplications";
import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { CandidateForm } from "./CandidateForm";
import { findJob, ICIMS_JOBS, inFrame, jobPath, viewPath } from "./jobs";
import { PortalPage } from "./PortalPage";

/** Links out of the frame, so that the whole page changes. */
const outerPath = (job: AtsJob) => `/test-site${jobPath(job)}`;

export function IcimsSearchPage() {
  return (
    <PortalPage>
      <h1>Search results</h1>
      <div className="at-list">
        {ICIMS_JOBS.filter((job) => job.state !== "closed").map((job) => (
          <div key={job.id} className="at-row">
            <div>
              <a href={outerPath(job)} target="_top">
                {job.title}
              </a>
              <p className="at-muted">IN-{job.location}</p>
            </div>
          </div>
        ))}
      </div>
    </PortalPage>
  );
}

export function IcimsDashboardPage() {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  return (
    <PortalPage>
      {signedIn ? (
        <>
          <h1>Dashboard</h1>
          <h2>Past Job Submittals</h2>
          <MyApplications
            jobs={ICIMS_JOBS}
            sentLabel="Submitted"
            draftLabel="Incomplete"
            jobPath={(job) => inFrame(jobPath(job))}
            applyPath={(job) => inFrame(viewPath(job, "candidate"))}
          />
        </>
      ) : (
        <SignIn heading="Log back in" />
      )}
    </PortalPage>
  );
}

export function IcimsJobPage() {
  const { id, view } = useParams();
  const job = findJob(id);
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");

  return (
    <PortalPage>
      {!job || job.state === "closed" ? (
        <>
          <h1>The job you are looking for is no longer available</h1>
          <Link to={inFrame("/icims/jobs/search")}>View all open jobs</Link>
        </>
      ) : view === "job" ? (
        <JobView job={job} />
      ) : signedIn ? (
        <CandidateForm key={job.id} job={job} onQuestions={view === "questions"} />
      ) : (
        <SignIn heading="Enter your information" />
      )}
    </PortalPage>
  );
}

/** Says nothing of the company, whose name is only on the page around the frame. */
function JobView({ job }: { job: AtsJob }) {
  const { cx } = useMarkup();
  const markup = useTestSite((state) => state.settings.markup);
  return (
    <>
      {markup === "classic" && <JobData job={job} />}
      <h1 className={cx("", "iCIMS_Header")}>{job.title}</h1>
      <dl className={cx("at-facts", "iCIMS_JobHeaderTable")}>
        <dt className={cx("", "iCIMS_JobHeaderField")}>Job Locations</dt>
        <dd className={cx("", "iCIMS_JobHeaderData")}>IN-{job.location}</dd>
        <dt className={cx("", "iCIMS_JobHeaderField")}>ID</dt>
        <dd className={cx("", "iCIMS_JobHeaderData")}>2026-{job.id}</dd>
        <dt className={cx("", "iCIMS_JobHeaderField")}>Experience</dt>
        <dd className={cx("", "iCIMS_JobHeaderData")}>{job.experience}</dd>
        <dt className={cx("", "iCIMS_JobHeaderField")}>Remote</dt>
        <dd className={cx("", "iCIMS_JobHeaderData")}>{job.workplace}</dd>
      </dl>
      <div className={cx("", "iCIMS_InfoMsg_Job")}>
        <JobText key={job.id} job={job} />
      </div>
      <Link
        to={inFrame(viewPath(job, "candidate"))}
        className={cx("at-button", "iCIMS_ApplyOnlineButton")}
      >
        Apply for this job online
      </Link>
    </>
  );
}
