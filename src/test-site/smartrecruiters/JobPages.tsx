import { Link, useParams } from "react-router";

import { Frame } from "../ats/Frame";
import { JobText } from "../ats/JobText";
import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { applyPath, findJob, jobPath, LIST_PATH, SMARTRECRUITERS_JOBS } from "./jobs";
import "./smartrecruiters.css";

const FRAME = { theme: "sr-theme", brand: "Brightpath Labs", homePath: LIST_PATH };

export function SmartRecruitersListPage() {
  return (
    <Frame {...FRAME} title="Brightpath Labs Jobs">
      <h1>Open jobs at Brightpath Labs</h1>
      <div className="at-list">
        {SMARTRECRUITERS_JOBS.filter((job) => job.state !== "closed").map((job) => (
          <div key={job.id} className="at-row">
            <div>
              <Link to={jobPath(job)}>{job.title}</Link>
              <p className="at-muted">{job.location}, India</p>
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** There are no accounts, so the page can't say that a visitor has already applied. */
export function SmartRecruitersJobPage() {
  const job = findJob(useParams().name);
  const { cx, data } = useMarkup();
  const markup = useTestSite((state) => state.settings.markup);

  if (!job) {
    return (
      <Frame {...FRAME} title="Job not found">
        <h1>Sorry, this job doesn’t exist</h1>
        <Link to={LIST_PATH}>See open jobs</Link>
      </Frame>
    );
  }
  return (
    <Frame {...FRAME} title={`${job.company} ${job.title} | SmartRecruiters-style`}>
      {markup === "classic" && <JobData job={job} />}
      <h1 className={cx("", "job-title")}>{job.title}</h1>
      <p className={cx("at-muted", "job-details")}>
        {job.location}, India · Full-time · {job.workplace} · {job.experience}
      </p>
      {job.state === "closed" ? (
        <p className="at-notice is-error">This job has expired</p>
      ) : (
        <Link to={applyPath(job)} className="at-button" {...data({ id: "st-apply" })}>
          I’m interested
        </Link>
      )}
      <JobText key={job.id} job={job} />
    </Frame>
  );
}
