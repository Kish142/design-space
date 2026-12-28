import { useEffect } from "react";
import { useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import { JobDetail } from "./JobDetail";
import { findJob, JOBS } from "./jobs";
import "./linkedin.css";
import { Logo } from "./Logo";
import { SiteHeader } from "./SiteHeader";
import { readApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";

export function JobSearchPage() {
  const [params, setParams] = useSearchParams();
  const { cx, data } = useMarkup();
  const applications = useTestSite((state) => state.applications);

  const keywords = (params.get("keywords") ?? "").toLowerCase();
  const easyOnly = params.get("f_AL") === "true";
  const results = JOBS.filter(
    (job) =>
      (!easyOnly || job.apply === "easy") &&
      `${job.title} ${job.company} ${job.requirements.join(" ")}`.toLowerCase().includes(keywords),
  );
  const requestedId = params.get("currentJobId");
  const current = requestedId ? findJob(requestedId) : results[0];

  useEffect(() => {
    document.title = "Jobs search | Test Jobs";
  }, []);

  const change = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <div className="ln-page">
      <SiteHeader />
      <div className="ln-filters">
        <button
          type="button"
          className="ln-chip"
          aria-pressed={easyOnly}
          onClick={() => change("f_AL", easyOnly ? null : "true")}
        >
          Easy Apply
        </button>
      </div>
      <main className="ln-search-layout">
        <section
          className={cx("ln-results", "scaffold-layout__list jobs-search-results-list")}
          aria-label="Search results"
        >
          <header className="ln-results__head">
            <h1>{keywords ? `“${params.get("keywords")}” in India` : "Jobs in India"}</h1>
            <p>{results.length} results</p>
          </header>
          <ul>
            {results.map((job) => (
              <li
                key={job.id}
                className={cx("ln-result", "scaffold-layout__list-item")}
                {...data({ "data-occludable-job-id": job.id })}
              >
                <div
                  className={cx(
                    `ln-card ${job.id === current?.id ? "is-active" : ""}`,
                    "job-card-container",
                  )}
                  {...data({ "data-job-id": job.id })}
                >
                  <Logo job={job} size={52} />
                  <div className="ln-card__text">
                    <a
                      href={`/test-site/linkedin/jobs/view/${job.id}/`}
                      className={cx(
                        "ln-card__title",
                        "job-card-container__link job-card-list__title",
                      )}
                      aria-current={job.id === current?.id ? "true" : undefined}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        change("currentJobId", job.id);
                      }}
                    >
                      {job.title}
                    </a>
                    <div className={cx("", "artdeco-entity-lockup__subtitle")}>{job.company}</div>
                    <div className={cx("ln-muted", "artdeco-entity-lockup__caption")}>
                      {job.location} ({job.workplace})
                    </div>
                    <div className={cx("ln-card__foot", "job-card-container__footer-wrapper")}>
                      {readApplication(job, applications[job.id]).appliedAt
                        ? "Applied"
                        : [job.promoted && "Promoted", job.apply === "easy" && "Easy Apply"]
                            .filter(Boolean)
                            .join(" · ") || job.posted}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {results.length === 0 && <p className="ln-empty">No matching jobs found.</p>}
        </section>
        <section
          className={cx("ln-detail-pane", "scaffold-layout__detail jobs-search__job-details")}
          aria-label="Job details"
        >
          {current ? (
            <JobDetail key={current.id} job={current} />
          ) : (
            <p className="ln-empty">
              {requestedId
                ? "This job is no longer available."
                : "Select a job to see its details."}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
