import { useEffect } from "react";
import { Link, useParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import "./ashby.css";
import { ASHBY_JOBS, jobPath } from "./jobs";

export function AshbyBoardPage() {
  const { org } = useParams();
  const { cx } = useMarkup();
  const jobs = ASHBY_JOBS.filter((job) => job.org === org);
  const company = jobs[0]?.company ?? "Company";
  const departments = [...new Set(jobs.map((job) => job.department))];

  useEffect(() => {
    document.title = `${company} Jobs`;
  }, [company]);

  return (
    <div className="as-page">
      <main className="as-content">
        <p className="as-brand">{company}</p>
        <h1>Open Positions ({jobs.length})</h1>
        {departments.map((department) => (
          <section key={department}>
            <h2 className={cx("", "ashby-department-heading")}>{department}</h2>
            <ul className="as-jobs">
              {jobs
                .filter((job) => job.department === department)
                .map((job) => (
                  <li key={job.id} className={cx("", "ashby-job-posting-brief")}>
                    <Link to={jobPath(job)}>
                      <h3 className={cx("", "ashby-job-posting-brief-title")}>{job.title}</h3>
                      <p className={cx("as-muted", "ashby-job-posting-brief-details")}>
                        {job.department} • {job.location} • {job.employmentType} • {job.workplace}
                      </p>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
