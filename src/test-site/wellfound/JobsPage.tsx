import { X } from "lucide-react";
import { Link, useSearchParams } from "react-router";

import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { ApplyArea } from "./ApplyArea";
import {
  findWellfoundJob,
  jobPath,
  LIST_PATH,
  slideInPath,
  WELLFOUND_JOBS,
  type WellfoundJob,
} from "./jobs";
import { CompanyLogo, JobHeader, JobText } from "./JobText";
import { AccountPage } from "./SiteFrame";

const COMPANIES = [...new Set(WELLFOUND_JOBS.map((job) => job.company))];

/** Jobs grouped by company. The open job slides in over them, so the page's first h1 isn't its title. */
export function JobsPage() {
  const [params] = useSearchParams();
  const { data } = useMarkup();
  const open = findWellfoundJob(params.get("job_listing_slug"));

  return (
    <AccountPage title="Jobs">
      <h1>Engineering jobs in India</h1>
      {COMPANIES.map((company) => {
        const jobs = WELLFOUND_JOBS.filter(
          (job) => job.company === company && job.state !== "removed",
        );
        return (
          <section
            key={company}
            className="wf-startup"
            aria-label={company}
            {...data({ "data-test": "StartupResult" })}
          >
            <div className="wf-company">
              <CompanyLogo job={jobs[0]} />
              <h2>{company}</h2>
            </div>
            {jobs.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </section>
        );
      })}
      {open && <SlideIn key={open.id} job={open} />}
    </AccountPage>
  );
}

function JobRow({ job }: { job: WellfoundJob }) {
  const { data } = useMarkup();
  const { appliedAt } = useApplication(job);
  return (
    <div className="wf-row">
      <div>
        <Link to={jobPath(job)}>{job.title}</Link>
        <p className="wf-muted">
          {job.location} • {job.pay}
        </p>
      </div>
      {appliedAt && <span>✓ Applied</span>}
      <Link
        to={slideInPath(job)}
        className="wf-button is-plain"
        aria-label={`Learn more about ${job.title}`}
        {...data({ "data-test": "LearnMoreButton" })}
      >
        Learn more
      </Link>
    </div>
  );
}

function SlideIn({ job }: { job: WellfoundJob }) {
  const { data } = useMarkup();
  return (
    <aside
      className="wf-slide-in"
      role="dialog"
      aria-label={`${job.title} at ${job.company}`}
      {...data({ "data-test": "JobListingSlideIn" })}
    >
      <Link
        to={LIST_PATH}
        className="wf-close"
        aria-label="Close"
        {...data({ "data-test": "closeButton" })}
      >
        <X size={20} aria-hidden />
      </Link>
      <article className="wf-job">
        <JobHeader job={job} />
        <JobText job={job} />
        <ApplyArea job={job} inline />
      </article>
    </aside>
  );
}
