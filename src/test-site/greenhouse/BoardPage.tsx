import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router";

import "./greenhouse.css";
import { GREENHOUSE_JOBS, jobPath } from "./jobs";

export function BoardPage() {
  const { board } = useParams();
  const [params] = useSearchParams();
  const jobs = GREENHOUSE_JOBS.filter((job) => job.board === board);
  const company = jobs[0]?.company;

  useEffect(() => {
    document.title = company ? `Jobs at ${company}` : "Jobs";
  }, [company]);

  const departments = [...new Set(jobs.map((job) => job.department))];
  return (
    <main className="gh-page">
      {params.get("error") === "true" && (
        <p className="gh-banner" role="alert">
          The job you are looking for is no longer open.
        </p>
      )}
      <h1>{company ? `Current openings at ${company}` : "This company has no job board"}</h1>
      {departments.map((department) => (
        <section key={department} className="gh-department">
          <h2>{department}</h2>
          {jobs
            .filter((job) => job.department === department)
            .map((job) => (
              <Link key={job.id} to={jobPath(job)}>
                <strong>{job.title}</strong>
                <span className="gh-muted">{job.location}</span>
              </Link>
            ))}
        </section>
      ))}
    </main>
  );
}
