import { Link, Navigate, useLocation, useParams } from "react-router";

import { JobText } from "../ats/JobText";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { applyPath, findJob, jobPath, LIST_PATH, redirectPath, SUCCESSFACTORS_JOBS } from "./jobs";
import { SiteFrame } from "./SiteFrame";

export function SuccessFactorsSearchPage() {
  const { cx, data } = useMarkup();
  return (
    <SiteFrame title="Search jobs | Brightpath Labs Careers">
      <h1>Search results</h1>
      <table className="sf-results" {...data({ id: "searchresults" })}>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Location</th>
          </tr>
        </thead>
        <tbody>
          {SUCCESSFACTORS_JOBS.filter((job) => job.state !== "closed").map((job) => (
            <tr key={job.id} className={cx("", "data-row")}>
              <td>
                <Link to={jobPath(job)} className={cx("", "jobTitle-link")}>
                  {job.title}
                </Link>
              </td>
              <td className={cx("", "jobLocation")}>{job.location}, IN</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SiteFrame>
  );
}

/** The job's data is in meta elements, not in a script as on other sites. */
export function SuccessFactorsJobPage() {
  const job = findJob(useParams().jobId);
  const { cx } = useMarkup();
  const markup = useTestSite((state) => state.settings.markup);

  if (!job || job.state === "closed") {
    return (
      <SiteFrame title="Job not available | Brightpath Labs Careers">
        <h1>Sorry, this position has been filled</h1>
        <Link to={LIST_PATH}>Search jobs</Link>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame title={`${job.title} Job Details | Brightpath Labs Careers`}>
      <div
        className={cx("sf-job", "jobDisplay")}
        {...(markup === "classic" && {
          itemScope: true,
          itemType: "http://schema.org/JobPosting",
        })}
      >
        {markup === "classic" && (
          <>
            <meta itemProp="hiringOrganization" content={job.company} />
            <meta itemProp="datePosted" content="Mon Dec 14 00:00:00 UTC 2026" />
          </>
        )}
        <h1 className={cx("", "jobTitle")}>{job.title}</h1>
        <p className="at-muted">
          {job.location}, IN · {job.workplace} · {job.experience} · Requisition ID {job.id}
        </p>
        <Link
          to={redirectPath(job)}
          state={{ fromJob: true }}
          className={cx("at-button", "apply dialogApplyBtn")}
        >
          Apply now
        </Link>
        <div className={cx("", "jobdescription")}>
          <JobText key={job.id} job={job} />
        </div>
      </div>
    </SiteFrame>
  );
}

/** Works only when it is followed from the job page. Opened by itself it leads to the search. */
export function ApplyRedirectPage() {
  const job = findJob(useParams().jobId);
  const { state } = useLocation();
  const fromJob = (state as { fromJob?: boolean } | null)?.fromJob;
  return <Navigate to={job && fromJob ? applyPath(job) : LIST_PATH} replace />;
}
