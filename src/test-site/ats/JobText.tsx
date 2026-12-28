import { useEffect, useState } from "react";

import type { AtsJob } from "./jobs";

/** The description, with headings that match the level the page is at. */
export function JobText({ job }: { job: AtsJob }) {
  const [loaded, setLoaded] = useState(!job.descriptionDelay);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  if (!loaded) return <p role="status">Loading</p>;
  return (
    <div className="at-text">
      <h2>About the job</h2>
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
  );
}
