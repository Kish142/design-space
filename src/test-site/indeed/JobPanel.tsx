import { useEffect, useState } from "react";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { startPath, type IndeedJob } from "./jobs";

interface JobPanelProps {
  job: IndeedJob;
  heading: "h1" | "h2";
  /** How long the panel takes to show the job. */
  delay: number;
  /** Only the job's own page has the embedded job data. */
  showData?: boolean;
}

export function JobPanel({ job, heading: Heading, delay, showData }: JobPanelProps) {
  const { cx, data } = useMarkup();
  const markup = useTestSite((state) => state.settings.markup);
  const wait = job.descriptionDelay ?? delay;
  const [loaded, setLoaded] = useState(wait === 0);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), wait);
    return () => window.clearTimeout(timer);
  }, [loaded, wait]);

  if (!loaded) return <p role="status">Loading job</p>;
  return (
    <article className={cx("in-job", "jobsearch-JobComponent")}>
      {showData && markup === "classic" && <JobData job={job} />}
      {job.state === "expired" && (
        <div className="in-notice is-warning" role="status">
          <h3>This job has expired</h3>
          <p>
            Reasons could include: the employer is not accepting applications, is not actively
            hiring, or is reviewing applications.
          </p>
        </div>
      )}
      <Heading
        className={cx("", "jobsearch-JobInfoHeader-title")}
        {...data({ "data-testid": "jobsearch-JobInfoHeader-title" })}
      >
        {job.title}
        {/* Part of the heading's text, though nobody sees it. */}
        <span className="in-hidden"> - job post</span>
      </Heading>
      <p {...data({ "data-testid": "inlineHeader-companyName" })}>{job.company}</p>
      <p {...data({ "data-testid": "inlineHeader-companyLocation" })}>{job.location}</p>
      <p className="in-muted" {...data({ id: "salaryInfoAndJobType" })}>
        {job.salary} - {job.jobType}
      </p>
      {job.state !== "expired" && <ApplyButton job={job} />}
      <section {...data({ id: "jobDetailsSection" })}>
        <h3>Job details</h3>
        <p>
          {job.jobType} · {job.workplace}
        </p>
      </section>
      <section>
        <h3>Full job description</h3>
        <div
          className={cx("in-text", "jobsearch-JobComponent-description")}
          {...data({ id: "jobDescriptionText" })}
        >
          <p>{job.about}</p>
          <p>
            <b>What you’ll do</b>
          </p>
          <ul>
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>
            <b>What you’ll bring</b>
          </p>
          <ul>
            {job.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}

function ApplyButton({ job }: { job: IndeedJob }) {
  const { data } = useMarkup();
  const { appliedAt } = useApplication(job);
  if (appliedAt) {
    return (
      <button type="button" className="in-button" disabled aria-label="Applied">
        Applied
      </button>
    );
  }
  const isExternal = job.apply === "external";
  return (
    <a
      href={`/test-site${isExternal ? `/careers/jobs/${job.id}` : startPath(job)}`}
      target="_blank"
      rel="noopener"
      className="in-button"
      {...data({ "data-testid": isExternal ? "viewjob-apply" : "viewjob-indeed-apply" })}
    >
      {isExternal ? "Apply on company site" : "Apply now"}
    </a>
  );
}
