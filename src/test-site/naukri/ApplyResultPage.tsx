import { CircleCheck, Info } from "lucide-react";
import { Link, useSearchParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import { findNaukriJob, listingPath, type NaukriJob } from "./jobs";
import { SiteFrame } from "./SiteFrame";
import { RESULT } from "./useDirectApply";

function readResults(value: string | null): { job: NaukriJob; code: number }[] {
  try {
    const codes = JSON.parse(value ?? "{}") as Record<string, number>;
    return Object.entries(codes).flatMap(([id, code]) => {
      const job = findNaukriJob(id);
      return job ? [{ job, code }] : [];
    });
  } catch {
    return [];
  }
}

const REFUSALS: Record<number, string> = {
  [RESULT.alreadyApplied]: "You have already applied to this job",
  [RESULT.needsAnswers]: "The recruiter needs more answers. Open this job to apply",
};

/** Its title is always "Apply Confirmation", even when nothing was sent, as on the real site. */
export function ApplyResultPage({ redirected = false }: { redirected?: boolean }) {
  const { cx } = useMarkup();
  const [params] = useSearchParams();
  const results = readResults(params.get("multiApplyResp"));
  const applied = results.filter(({ code }) => code === RESULT.applied);
  const refused = results.filter(({ code }) => code !== RESULT.applied);

  if (redirected && results.length > 0) {
    const { job } = results[0];
    return (
      <SiteFrame title="Apply Confirmation">
        <main className="nk-narrow">
          <section className="nk-box nk-result">
            <Info size={36} aria-hidden />
            <h1>Complete your application on the company site</h1>
            <p>
              {job.company} takes applications for {job.title} on its own website.
            </p>
            <a
              className="nk-button"
              href={`/test-site/careers/jobs/${job.id}`}
              target="_blank"
              rel="noreferrer"
            >
              Continue to company site
            </a>
          </section>
        </main>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame title="Apply Confirmation">
      <main className="nk-narrow">
        <section className="nk-box nk-result">
          {results.length === 0 && <h1>There is nothing to show here</h1>}
          {applied.length > 0 && (
            <>
              <CircleCheck size={40} className="is-good" aria-hidden />
              {applied.length === 1 ? (
                <h1 className={cx("", "apply-message")}>
                  Applied to <span>“{applied[0].job.title}”</span>
                </h1>
              ) : (
                <h1 className={cx("", "apply-message")}>Applied to {applied.length} jobs</h1>
              )}
              <ul>
                {applied.map(({ job }) => (
                  <li key={job.id}>
                    <Link to={listingPath(job)}>{job.title}</Link>, {job.company}
                  </li>
                ))}
              </ul>
            </>
          )}
          {refused.length > 0 && (
            <>
              {applied.length === 0 && <Info size={36} aria-hidden />}
              <h2>
                {refused.length === 1 ? "1 job was" : `${refused.length} jobs were`} not applied to
              </h2>
              <ul>
                {refused.map(({ job, code }) => (
                  <li key={job.id}>
                    <Link to={listingPath(job)}>{job.title}</Link>, {job.company}
                    <br />
                    <span className="nk-muted">
                      {REFUSALS[code] ?? "This job can’t be applied to"}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link to="/naukri/jobs" className="nk-button is-outline">
            See more jobs
          </Link>
        </section>
      </main>
    </SiteFrame>
  );
}
