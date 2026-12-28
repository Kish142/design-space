import { useState } from "react";
import { Link, useParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import { jobPath, WORKDAY_JOBS } from "./jobs";
import { PageNotFound, SiteFrame } from "./SiteFrame";

export function SearchPage() {
  const { tenant } = useParams();
  const { data } = useMarkup();
  const [search, setSearch] = useState("");
  const jobs = WORKDAY_JOBS.filter((job) => job.tenant === tenant);
  if (!tenant || jobs.length === 0) return <PageNotFound />;

  const found = jobs.filter(({ title }) => title.toLowerCase().includes(search.toLowerCase()));
  return (
    <SiteFrame title="Search for Jobs" tenant={tenant}>
      <main className="wd-content">
        <h1>Search for Jobs</h1>
        <input
          type="search"
          className="wd-search"
          aria-label="Search for jobs or keywords"
          placeholder="Search for jobs or keywords"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          {...data({ "data-automation-id": "keywordSearchInput" })}
        />
        <p {...data({ "data-automation-id": "jobFoundText" })}>
          {found.length} {found.length === 1 ? "JOB" : "JOBS"} FOUND
        </p>
        <ul className="wd-jobs" {...data({ "data-automation-id": "jobResults" })}>
          {found.map((job) => (
            <li key={job.id}>
              <h3>
                <Link to={jobPath(job)} {...data({ "data-automation-id": "jobTitle" })}>
                  {job.title}
                </Link>
              </h3>
              <p {...data({ "data-automation-id": "locations" })}>{job.location}</p>
              <p className="wd-muted" {...data({ "data-automation-id": "postedOn" })}>
                {job.postedOn}
              </p>
              <p className="wd-muted" {...data({ "data-automation-id": "subtitle" })}>
                {job.id}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </SiteFrame>
  );
}
