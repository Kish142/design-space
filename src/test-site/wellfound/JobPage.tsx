import { Link, useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplyArea } from "./ApplyArea";
import { findWellfoundJob, LIST_PATH } from "./jobs";
import { JobHeader, JobText } from "./JobText";
import { SiteFrame } from "./SiteFrame";

/** One job on its own page. The same job also has an address under its company. */
export function WellfoundJobPage() {
  const job = findWellfoundJob(useParams().name);
  const markup = useTestSite((state) => state.settings.markup);
  const { cx } = useMarkup();

  if (!job) {
    return (
      <SiteFrame title="Page not found">
        <h1>Page not found</h1>
        <p>This job doesn’t exist, or the company took it down.</p>
        <Link to={LIST_PATH}>See all jobs</Link>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame title={`${job.title} at ${job.company} • ${job.location}`}>
      <article key={job.id} className="wf-job">
        {markup === "classic" && <JobData job={job} skills={job.skills} />}
        <JobHeader job={job} />
        {/* Empty shells of other pop-ups come before the application's. */}
        <div hidden role="dialog" className={cx("", "ReactModal__Content")} />
        <div hidden role="dialog" className={cx("", "ReactModal__Content")} />
        <ApplyArea job={job} />
        <JobText job={job} />
      </article>
    </SiteFrame>
  );
}
