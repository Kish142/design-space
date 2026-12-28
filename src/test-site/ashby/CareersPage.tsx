import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import { embedOrigin, useEmbeddedForm } from "../shared/embed-bridge";
import "./ashby.css";
import { ASHBY_JOBS, findAshbyJob, hostedPath, jobPath, type AshbyJob } from "./jobs";

/** A company's own site. The job itself is only inside the iframe. */
export function AshbyCareersPage() {
  const { org } = useParams();
  const [params] = useSearchParams();
  const job = findAshbyJob(org, params.get("ashby_jid"));
  const jobs = ASHBY_JOBS.filter((item) => item.org === org && item.embedded);
  const company = ASHBY_JOBS.find((item) => item.org === org)?.company ?? "Company";

  useEffect(() => {
    document.title = `Careers at ${company}`;
  }, [company]);

  return (
    <div className="as-page">
      <header className="as-header">
        <span className="as-brand">{company}</span>
      </header>
      <main className="as-content">
        <h1>Work with us</h1>
        {job ? (
          <JobFrame key={job.id} job={job} />
        ) : (
          <ul className="as-jobs">
            {jobs.map((item) => (
              <li key={item.id}>
                <Link to={jobPath(item)}>{item.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function JobFrame({ job }: { job: AshbyJob }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEmbeddedForm(frameRef);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div id="ashby_embed">
      {loaded && (
        <iframe
          ref={frameRef}
          id="ashby_embed_iframe"
          title="Job board"
          src={`${embedOrigin()}/test-site${hostedPath(job)}?embed=js`}
        />
      )}
    </div>
  );
}
