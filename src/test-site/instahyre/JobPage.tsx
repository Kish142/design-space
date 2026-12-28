import { useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { ApplySection } from "./ApplySection";
import { findInstahyreJob } from "./jobs";
import { JobHeader, JobText } from "./JobText";
import { SiteFrame } from "./SiteFrame";

/** The public page of one job. */
export function InstahyreJobPage() {
  const job = findInstahyreJob(useParams().name);
  const markup = useTestSite((state) => state.settings.markup);

  if (!job) {
    return (
      <SiteFrame title="Page not found">
        <h1>Page not found</h1>
        <p>We couldn’t find this job.</p>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame title={`${job.title} job at ${job.company}`}>
      <article key={job.id} className="ih-job">
        {markup === "classic" && <JobData job={job} skills={job.skills} />}
        <JobHeader job={job} />
        {job.state === "closed" ? (
          <p className="ih-notice is-error">This job is no longer accepting applications.</p>
        ) : (
          <ApplySection job={job} label="Apply now" />
        )}
        <JobText job={job} />
      </article>
    </SiteFrame>
  );
}
