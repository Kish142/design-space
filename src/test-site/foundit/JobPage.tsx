import { Link, useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { JobDetails } from "./JobDetails";
import { findFounditJob } from "./jobs";
import { SiteFrame } from "./SiteFrame";

export function FounditJobPage() {
  const job = findFounditJob(useParams().name);
  const markup = useTestSite((state) => state.settings.markup);
  return (
    <SiteFrame
      title={job ? `${job.title} Job in ${job.company} at ${job.location}` : "Job not found"}
    >
      <main className="fi-narrow">
        <section className="fi-box">
          {job ? (
            <>
              {markup === "classic" && <JobData job={job} skills={job.skills} />}
              <JobDetails key={job.id} job={job} />
            </>
          ) : (
            <>
              <h1>This job isn’t available</h1>
              <Link to="/foundit/srp/results">Search jobs</Link>
            </>
          )}
        </section>
      </main>
    </SiteFrame>
  );
}
