import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import "./indeed.css";
import { JobPanel } from "./JobPanel";
import { findIndeedJob, type IndeedJob } from "./jobs";
import { SiteHeader } from "./SiteHeader";

export function ViewJobPage() {
  const [params] = useSearchParams();
  const job = findIndeedJob(params.get("jk"));
  if (job?.state === "verify") return <VerifyFirst key={job.id} job={job} />;
  return <JobPageBody job={job} />;
}

function JobPageBody({ job }: { job: IndeedJob | undefined }) {
  useEffect(() => {
    document.title = job ? `${job.title} - ${job.location} - Test Jobs` : "Not found | Test Jobs";
  }, [job]);

  return (
    <div className="in-page">
      <SiteHeader />
      <main className="in-content">
        {job ? (
          <JobPanel key={job.id} job={job} heading="h1" delay={0} showData />
        ) : (
          <>
            <h1>We can’t find this page</h1>
            <Link to="/indeed/jobs">Find jobs</Link>
          </>
        )}
      </main>
    </div>
  );
}

/** Stands in for the check that a person is visiting. The job isn't in the page until it is done. */
function VerifyFirst({ job }: { job: IndeedJob }) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    if (!passed) document.title = "Just a moment...";
  }, [passed]);

  if (passed) return <JobPageBody job={job} />;
  return (
    <div className="in-page">
      <main className="in-content">
        <h1>Additional Verification Required</h1>
        <p>Confirm that you are a person to see this page.</p>
        <button type="button" className="in-button" onClick={() => setPassed(true)}>
          I am a person
        </button>
      </main>
    </div>
  );
}
