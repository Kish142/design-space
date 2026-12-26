import type { TestJob } from "./jobs";

export function Logo({ job, size }: { job: TestJob; size: number }) {
  return (
    <span
      className="ln-company-logo"
      aria-hidden
      style={{ width: size, height: size, background: job.color, fontSize: size * 0.42 }}
    >
      {job.company[0]}
    </span>
  );
}
