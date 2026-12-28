import { useState } from "react";
import { useSearchParams } from "react-router";

import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { INSTAHYRE_JOBS, type InstahyreJob } from "./jobs";
import { JobDialog } from "./JobDialog";
import { AccountPage } from "./SiteFrame";

/** The signed-in list. Jobs open in a pop-up, and neither the list nor the address links to them. */
export function OpportunitiesPage() {
  const [params, setParams] = useSearchParams();
  const { cx } = useMarkup();
  const [open, setOpen] = useState<InstahyreJob | null>(null);
  const showsApplied = params.get("status") === "1";
  const tabs = [
    { name: "Matching", active: !showsApplied, search: { matching: "true" } },
    { name: "Applied", active: showsApplied, search: { matching: "true", status: "1" } },
  ];

  return (
    <AccountPage title="Opportunities">
      <h1>Opportunities</h1>
      <div className="ih-tabs" role="group" aria-label="Show">
        {tabs.map(({ name, active, search }) => (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={() => setParams(search as Record<string, string>)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="ih-list">
        {INSTAHYRE_JOBS.filter((job) => job.state !== "closed").map((job) => (
          <OpportunityRow
            key={job.id}
            job={job}
            showsApplied={showsApplied}
            onOpen={() => setOpen(job)}
          />
        ))}
      </div>
      {/* Empty and hidden, so the first match for these class names isn't the open pop-up. */}
      <div hidden className={cx("", "application-modal-wrap candidate-apply-modal")} />
      {open && <JobDialog key={open.id} job={open} onClose={() => setOpen(null)} />}
    </AccountPage>
  );
}

interface OpportunityRowProps {
  job: InstahyreJob;
  showsApplied: boolean;
  onOpen: () => void;
}

/** A job leaves the list after applying, and just the same after "Not interested". */
function OpportunityRow({ job, showsApplied, onOpen }: OpportunityRowProps) {
  const { cx, data } = useMarkup();
  const { appliedAt, dismissed } = useApplication(job);
  if (dismissed || Boolean(appliedAt) !== showsApplied) return null;

  return (
    <div className={cx("ih-row", "employer-block employer-row")}>
      {/* Every row has the same ID, as on the real page. */}
      <a {...data({ id: "employer-profile-opportunity" })}>
        <h2 className={cx("", "company-name")}>
          {job.company} - {job.title}
        </h2>
        <p className={cx("ih-muted", "employer-locations")}>{job.location}</p>
        <p className="ih-muted">
          {job.founded} · {job.employees}
        </p>
        <p>{job.skills.join(", ")}</p>
      </a>
      <div className={cx("", "action-links")}>
        {appliedAt ? (
          <span>Applied {daysAgo(appliedAt)}</span>
        ) : (
          <button
            type="button"
            className={cx("ih-button is-outline", "button-interested")}
            {...data({ id: "interested-btn" })}
            onClick={onOpen}
          >
            View <span className="ih-hidden">{job.title}</span> »
          </button>
        )}
      </div>
    </div>
  );
}

function daysAgo(time: number) {
  const days = Math.floor((Date.now() - time) / 86_400_000);
  return days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"} ago`;
}
