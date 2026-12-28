import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { careersPath, findWorkdayJob, jobPath, type WorkdayJob } from "./jobs";
import { Loading, PageNotFound, SiteFrame } from "./SiteFrame";

export function WorkdayJobPage() {
  const { tenant, jobName } = useParams();
  const job = findWorkdayJob(tenant, jobName);
  if (!job) return <PageNotFound tenant={tenant} />;
  return (
    <SiteFrame title={job.title} tenant={job.tenant}>
      <JobDetails key={job.id} job={job} />
    </SiteFrame>
  );
}

function JobDetails({ job }: { job: WorkdayJob }) {
  const { data } = useMarkup();
  const { markup, session } = useTestSite((state) => state.settings);
  const { appliedAt, draft } = useApplication(job);
  const [loaded, setLoaded] = useState(!job.descriptionDelay);
  const signedIn = session !== "signed-out";

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  const facts = [
    ["locations", "locations", job.location],
    ["remoteType", "remote type", job.workplace],
    ["time", "time type", job.timeType],
    ["postedOn", "posted on", job.postedOn],
    ["requisitionId", "job requisition id", job.id],
  ];
  return (
    <main className="wd-content" {...data({ "data-automation-id": "jobPostingPage" })}>
      {markup === "classic" && loaded && <JobData job={job} />}
      <h2 {...data({ "data-automation-id": "jobPostingHeader" })}>{job.title}</h2>
      {signedIn && appliedAt ? (
        <div className="wd-notice" {...data({ "data-automation-id": "alreadyApplied" })}>
          <p>You’ve already applied for this job.</p>
          <Link to={`${careersPath(job.tenant)}/userHome`}>View My Applications</Link>
        </div>
      ) : (
        <Link
          to={signedIn && draft ? `${jobPath(job)}/apply/applyManually` : `${jobPath(job)}/apply`}
          role="button"
          className="wd-button"
          {...data({ "data-automation-id": "adventureButton" })}
        >
          {signedIn && draft ? "Continue Application" : "Apply"}
        </Link>
      )}
      <div className="wd-facts" {...data({ "data-automation-id": "job-posting-details" })}>
        {facts.map(([hook, name, value]) => (
          <dl key={hook} {...data({ "data-automation-id": hook })}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </dl>
        ))}
      </div>
      {loaded ? (
        <div
          className="wd-description"
          {...data({ "data-automation-id": "jobPostingDescription" })}
        >
          <p>{job.about}</p>
          <p>
            <b>What you’ll do</b>
          </p>
          <ul>
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>
            <b>What you’ll bring</b>
          </p>
          <ul>
            {job.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <Loading />
      )}
    </main>
  );
}
