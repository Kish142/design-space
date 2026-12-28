import { useEffect, useState } from "react";

import { useMarkup } from "../shared/useMarkup";
import type { InstahyreJob } from "./jobs";

export function JobHeader({ job }: { job: InstahyreJob }) {
  const { cx } = useMarkup();
  return (
    <header className={cx("", "profile-info")}>
      <h1>{job.title}</h1>
      <h2 className={cx("", "company-name")}>{job.company}</h2>
      <p className={cx("ih-muted", "job-locations")}>
        <span className={cx("", "location-span")}>{job.location}</span>
        {" · "}
        <span className={cx("", "experience")}>{job.experience}</span>
      </p>
      <p className="ih-muted">
        {job.founded} · {job.employees} · {job.workplace}
      </p>
    </header>
  );
}

export function JobText({ job }: { job: InstahyreJob }) {
  const { cx, data } = useMarkup();
  const [loaded, setLoaded] = useState(!job.descriptionDelay);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  if (!loaded) return <p role="status">Loading job description</p>;
  return (
    <section
      className={cx("ih-text", "profile-content job-description")}
      {...data({ id: "job-description" })}
    >
      <h3>Job description</h3>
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
      <ul className="ih-skills">
        {job.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    </section>
  );
}
