import { useState } from "react";
import { useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import { readApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { JobDetails } from "./JobDetails";
import { FOUNDIT_JOBS, jobPath } from "./jobs";
import { SiteFrame } from "./SiteFrame";

/** A list with the open job beside it. The address stays the same whichever job is open. */
export function FounditSearchPage() {
  const [params, setParams] = useSearchParams();
  const { cx } = useMarkup();
  const applications = useTestSite((state) => state.applications);
  const query = params.get("query") ?? "";
  const [text, setText] = useState(query);
  const [openId, setOpenId] = useState("");

  const results = FOUNDIT_JOBS.filter(
    (job) =>
      job.state !== "expired" &&
      `${job.title} ${job.company} ${job.skills.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const open = results.find((job) => job.id === openId) ?? results[0];

  return (
    <SiteFrame title={`${query || "All"} Jobs in India`}>
      <form
        className="fi-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          setParams(text ? { query: text } : {});
        }}
      >
        <input
          type="search"
          aria-label="Search by skills, company or job title"
          placeholder="Search by skills, company or job title"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="fi-button">
          Search
        </button>
      </form>
      <main className="fi-split">
        <section aria-label="Search results" className={cx("fi-results", "srpCardContainer")}>
          <h1>
            {results.length} {query} jobs
          </h1>
          {results.map((job) => (
            <div
              key={job.id}
              className={cx(
                `fi-card ${job.id === open?.id ? "is-open" : ""}`,
                "cardContainer srpResultCardContainer",
              )}
            >
              <h2 className={cx("", "jobTitle")}>
                <a
                  href={`/test-site${jobPath(job)}`}
                  aria-current={job.id === open?.id ? "true" : undefined}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    setOpenId(job.id);
                  }}
                >
                  {job.title}
                </a>
              </h2>
              <p className={cx("", "companyName")}>{job.company}</p>
              <p className={cx("fi-muted", "details location")}>{job.location}</p>
              <p className="fi-muted">
                {job.experience} • {job.salary}
              </p>
              <p>
                {readApplication(job, applications[job.id]).appliedAt
                  ? "Applied"
                  : job.apply === "quick" && "Quick Apply"}
              </p>
            </div>
          ))}
        </section>
        <section aria-label="Job details" className={cx("fi-box fi-pane", "srpJdContainer")}>
          {open ? <JobDetails key={open.id} job={open} /> : <p>No jobs match this search.</p>}
        </section>
      </main>
    </SiteFrame>
  );
}
