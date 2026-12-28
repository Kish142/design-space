import { useEffect, useState } from "react";

import type { WellfoundJob } from "./jobs";

/** The heading has no hooks of its own. The company is best read from its logo's text. */
export function JobHeader({ job }: { job: WellfoundJob }) {
  return (
    <header className="wf-job-header">
      <div className="wf-company">
        <CompanyLogo job={job} />
        <span>{job.company}</span>
      </div>
      <h1>{job.title}</h1>
      <ul className="wf-facts">
        <li>{job.pay}</li>
        <li>{job.location}</li>
        <li>{job.experience} of experience</li>
        <li>Full Time</li>
      </ul>
    </header>
  );
}

export function CompanyLogo({ job }: { job: WellfoundJob }) {
  return (
    <span
      role="img"
      aria-label={`Avatar for ${job.company}`}
      className="wf-logo"
      style={{ background: job.color }}
    >
      {job.company[0]}
    </span>
  );
}

export function JobText({ job }: { job: WellfoundJob }) {
  const [loaded, setLoaded] = useState(!job.descriptionDelay);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  if (!loaded) return <p role="status">Loading</p>;
  return (
    <section className="wf-text" aria-label="Job description">
      <h2>About the job</h2>
      <p>{job.about}</p>
      <h3>What you’ll do</h3>
      <ul>
        {job.responsibilities.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>What you’ll bring</h3>
      <ul>
        {job.requirements.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Skills</h3>
      <p>{job.skills.join(", ")}</p>
      <h3>Remote work policy</h3>
      <p>{job.workplace}</p>
    </section>
  );
}
