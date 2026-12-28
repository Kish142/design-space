import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import "./indeed.css";
import { JobPanel } from "./JobPanel";
import { findIndeedJob, INDEED_JOBS } from "./jobs";
import { SiteHeader } from "./SiteHeader";

/** A list with the open job beside it. The address names the job only after a card is clicked. */
export function IndeedSearchPage() {
  const [params, setParams] = useSearchParams();
  const { cx, data } = useMarkup();
  const applications = useTestSite((state) => state.applications);
  const query = params.get("q") ?? "";
  const [text, setText] = useState(query);
  const results = INDEED_JOBS.filter((job) =>
    `${job.title} ${job.company}`.toLowerCase().includes(query.toLowerCase()),
  );
  const requested = params.get("vjk");
  const current = requested ? findIndeedJob(requested) : results[0];

  useEffect(() => {
    document.title = `${query || "All"} jobs in India | Test Jobs`;
  }, [query]);

  return (
    <div className="in-page">
      <SiteHeader />
      <form
        className="in-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setParams(text ? { q: text } : {});
        }}
      >
        <input
          type="search"
          aria-label="Job title, keywords, or company"
          placeholder="Job title, keywords, or company"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="in-button">
          Find jobs
        </button>
      </form>
      <main className={cx("in-split", "jobsearch-ResultsAndPane")}>
        <section
          aria-label="Search results"
          className={cx("in-results", "jobsearch-LeftPane")}
          {...data({ id: "mosaic-provider-jobcards" })}
        >
          <h1>{query ? `${query} jobs in India` : "Jobs in India"}</h1>
          {results.length === 0 && <p>No jobs match this search.</p>}
          <ul>
            {results.map((job) => (
              <li key={job.id}>
                <div
                  className={cx(
                    `in-card ${job.id === current?.id ? "is-active" : ""}`,
                    "job_seen_beacon",
                  )}
                >
                  <h2 className={cx("", "jobTitle")}>
                    <a
                      href={`/test-site/indeed/viewjob?jk=${job.id}`}
                      className={cx("", "jcs-JobTitle")}
                      aria-current={job.id === current?.id ? "true" : undefined}
                      {...data({ "data-jk": job.id })}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        const next = new URLSearchParams(params);
                        next.set("vjk", job.id);
                        setParams(next);
                      }}
                    >
                      {job.title}
                    </a>
                  </h2>
                  <p {...data({ "data-testid": "company-name" })}>{job.company}</p>
                  <p className="in-muted" {...data({ "data-testid": "text-location" })}>
                    {job.location}
                  </p>
                  <p className="in-muted">{job.salary}</p>
                  <p>
                    {readApplication(job, applications[job.id]).appliedAt
                      ? "Applied"
                      : job.apply === "form" && "Easily apply"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section
          aria-label="Job details"
          className={cx("in-pane", "jobsearch-RightPane")}
          {...data({ id: "jobsearch-ViewjobPaneWrapper" })}
        >
          {current ? (
            <JobPanel key={current.id} job={current} heading="h2" delay={600} />
          ) : (
            <p>Select a job to see its details.</p>
          )}
        </section>
      </main>
    </div>
  );
}
