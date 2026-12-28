import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import { embedOrigin, useEmbeddedForm } from "../shared/embed-bridge";
import "./greenhouse.css";
import { findGreenhouseJob, GREENHOUSE_JOBS, jobPath, type GreenhouseJob } from "./jobs";
import { JobText } from "./GreenhouseJobPage";

/** A company's own site, which loads the application form in an iframe a moment later. */
export function CompanyPage() {
  const { board } = useParams();
  const [params] = useSearchParams();
  const job = findGreenhouseJob(params.get("gh_jid"));
  const openings = GREENHOUSE_JOBS.filter((item) => item.board === board && item.embedded);
  const company = GREENHOUSE_JOBS.find((item) => item.board === board)?.company ?? "Company";

  useEffect(() => {
    document.title = job ? `${job.title} | ${company}` : `Openings | ${company}`;
  }, [job, company]);

  return (
    <div className="gh-company">
      <header>{company}</header>
      <main className="gh-page">
        {job ? (
          <>
            <h1>{job.title}</h1>
            <p className="gh-muted">{job.location}</p>
            <JobText job={job} />
            <FormFrame key={job.id} job={job} />
          </>
        ) : (
          <>
            <h1>Openings</h1>
            {openings.map((opening) => (
              <p key={opening.id}>
                <Link to={jobPath(opening)}>{opening.title}</Link>
              </p>
            ))}
          </>
        )}
      </main>
    </div>
  );
}

function FormFrame({ job }: { job: GreenhouseJob }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEmbeddedForm(frameRef);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div id="grnhse_app">
      {loaded && (
        <iframe
          ref={frameRef}
          id="grnhse_iframe"
          title="Job application form"
          src={`${embedOrigin()}/test-site/greenhouse/embed/job_app?for=${job.board}&token=${job.id}`}
        />
      )}
    </div>
  );
}
