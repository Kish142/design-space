import { useState } from "react";
import { Link, useParams } from "react-router";

import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { ApplicationFlow } from "./ApplicationFlow";
import { careersPath, findWorkdayJob, jobPath, type WorkdayJob } from "./jobs";
import { SignIn } from "./SignIn";
import { PageNotFound, SiteFrame } from "./SiteFrame";

/** The choice of how to start, then the form. The address stays the same through all its steps. */
export function ApplyPage() {
  const { tenant, jobName, method } = useParams();
  const { data } = useMarkup();
  const job = findWorkdayJob(tenant, jobName);
  if (!job) return <PageNotFound tenant={tenant} />;
  return (
    <SiteFrame title="Careers" tenant={job.tenant}>
      <main className="wd-content is-form" {...data({ "data-automation-id": "applyFlowPage" })}>
        <Link to={jobPath(job)} {...data({ "data-automation-id": "backToJobPosting" })}>
          Back to Job Posting
        </Link>
        <h2 {...data({ "data-automation-id": "jobTitleHeading" })}>{job.title}</h2>
        {method ? (
          <Application key={`${job.id}-${method}`} job={job} method={method} />
        ) : (
          <StartChoice job={job} />
        )}
      </main>
    </SiteFrame>
  );
}

function StartChoice({ job }: { job: WorkdayJob }) {
  const { data } = useMarkup();
  const choices = [
    ["autofillWithResume", "Autofill with Resume"],
    ["applyManually", "Apply Manually"],
    ["useMyLastApplication", "Use My Last Application"],
  ];
  return (
    <section className="wd-choices" {...data({ "data-automation-id": "applyAdventurePage" })}>
      <h3>Start Your Application</h3>
      {choices.map(([method, label]) => (
        <Link
          key={method}
          to={`${jobPath(job)}/apply/${method}`}
          role="button"
          className="wd-button is-outline"
          {...data({ "data-automation-id": method })}
        >
          {label}
        </Link>
      ))}
    </section>
  );
}

function Application({ job, method }: { job: WorkdayJob; method: string }) {
  const { data } = useMarkup();
  const { settings, changeSettings } = useTestSite();
  const { appliedAt } = useApplication(job);
  // Only what was true on arrival counts, so sending the form doesn't replace its confirmation.
  const [alreadyApplied] = useState(appliedAt !== undefined);
  const [timedOut, setTimedOut] = useState(false);

  if (settings.session === "signed-out") return <SignIn timedOut={timedOut} />;
  if (alreadyApplied) {
    return (
      <div className="wd-notice" {...data({ "data-automation-id": "alreadyApplied" })}>
        <p>You’ve already applied for this job.</p>
        <Link to={`${careersPath(job.tenant)}/userHome`}>View My Applications</Link>
      </div>
    );
  }
  return (
    <ApplicationFlow
      job={job}
      method={method}
      onSessionEnd={() => {
        setTimedOut(true);
        changeSettings({ session: "signed-out" });
      }}
    />
  );
}
