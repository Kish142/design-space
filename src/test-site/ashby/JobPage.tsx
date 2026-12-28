import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import { useParentSettings } from "../shared/embed-bridge";
import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplicationForm } from "./ApplicationForm";
import "./ashby.css";
import { findAshbyJob, hostedPath, type AshbyJob } from "./jobs";

/** The hosted job page. Its two tabs have their own addresses. It also fills the iframe. */
export function AshbyJobPage({ tab }: { tab: "overview" | "application" }) {
  const { org, jobId } = useParams();
  const ready = useParentSettings();
  const job = findAshbyJob(org, jobId);

  useEffect(() => {
    document.title = job ? `${job.title} @ ${job.company}` : "Jobs";
  }, [job]);

  if (!job) {
    return (
      <div className="as-page">
        <main className="as-content">
          <h1>Job not found</h1>
          <p>The job you requested was not found.</p>
          <Link to={`/ashby/${org}`}>View all open positions</Link>
        </main>
      </div>
    );
  }
  return ready && <LoadedJob key={job.id} job={job} tab={tab} />;
}

function LoadedJob({ job, tab }: { job: AshbyJob; tab: "overview" | "application" }) {
  const { cx } = useMarkup();
  const [params] = useSearchParams();
  const { markup, steps } = useTestSite((state) => state.settings);
  const [loaded, setLoaded] = useState(steps === "instant");
  const isEmbedded = params.get("embed") === "js";
  const query = isEmbedded ? "?embed=js" : "";

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), 2000);
    return () => window.clearTimeout(timer);
  }, [loaded]);

  // The real page is empty until its script has drawn everything.
  if (!loaded) return <div className="as-page" />;

  const facts = [
    ["Location", job.location],
    ["Employment Type", job.employmentType],
    ["Location Type", job.workplace],
    ["Department", job.department],
  ];
  const tabs = [
    { id: "job-overview", name: "Overview", panel: "overview", path: hostedPath(job) },
    {
      id: "job-application-form",
      name: "Application",
      panel: "form",
      path: `${hostedPath(job)}/application`,
    },
  ];
  const active = tab === "overview" ? tabs[0] : tabs[1];

  return (
    <div className={`as-page ${isEmbedded ? "is-embedded" : ""}`}>
      {markup === "classic" && <JobData job={job} />}
      {!isEmbedded && (
        <header className={cx("as-header", "ashby-job-posting-header")}>
          <span className="as-brand">{job.company}</span>
          <Link
            to={`/ashby/${job.org}`}
            className={cx("", "ashby-job-board-back-to-all-jobs-button")}
          >
            Back to all jobs
          </Link>
        </header>
      )}
      <main className="as-content">
        <h1 className={cx("", "ashby-job-posting-heading")}>{job.title}</h1>
        <div className="as-columns">
          <div className={cx("as-facts", "ashby-job-posting-left-pane")}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <h2>{name}</h2>
                <p>{value}</p>
              </div>
            ))}
          </div>
          <div className={cx("", "ashby-job-posting-right-pane")}>
            <nav role="tablist" className="as-tabs">
              {tabs.map(({ id, name, panel, path }) => (
                <Link
                  key={id}
                  id={id}
                  to={`${path}${query}`}
                  role="tab"
                  aria-selected={id === active.id}
                  aria-controls={id === active.id ? panel : undefined}
                >
                  {name}
                </Link>
              ))}
            </nav>
            <div id={active.panel} role="tabpanel" aria-labelledby={active.id} tabIndex={0}>
              {tab === "overview" ? (
                <Description job={job} applyPath={`${tabs[1].path}${query}`} />
              ) : (
                <ApplicationForm job={job} isEmbedded={isEmbedded} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Description({ job, applyPath }: { job: AshbyJob; applyPath: string }) {
  const { cx } = useMarkup();
  return (
    <>
      <div className={cx("as-text", "ashby-job-posting-right-pane-description")}>
        <p>{job.about}</p>
        <h2>What you’ll do</h2>
        <ul>
          {job.responsibilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2>What you’ll bring</h2>
        <ul>
          {job.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <Link to={applyPath} className="as-button">
        Apply for this Job
      </Link>
    </>
  );
}
