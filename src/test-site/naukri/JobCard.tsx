import { BriefcaseBusiness, FileText, IndianRupee, MapPin } from "lucide-react";

import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { listingPath, type NaukriJob } from "./jobs";
import { SaveButton } from "./SaveButton";
import { CompanyLogo } from "./SiteFrame";

export function JobCard({ job }: { job: NaukriJob }) {
  const { cx, data } = useMarkup();
  const { appliedAt } = useApplication(job);

  return (
    <article className={cx("nk-card", "srp-jobtuple-wrapper")} {...data({ "data-job-id": job.id })}>
      <div className={cx("nk-card__body", "cust-job-tuple")}>
        <div className="nk-card__head">
          <h2>
            <a
              className={cx("", "title")}
              title={job.title}
              href={`/test-site${listingPath(job)}`}
              target="_blank"
              rel="noreferrer"
            >
              {job.title}
            </a>
          </h2>
          <CompanyLogo company={job.company} color={job.color} />
        </div>
        <div className={cx("nk-company", "comp-dtls-wrap")}>
          <span className={cx("", "comp-name")}>{job.company}</span>
          {job.rating && <span className="nk-rating">★ {job.rating}</span>}
        </div>
        <div className={cx("nk-facts", "job-details")}>
          <span className={cx("", "exp")}>
            <BriefcaseBusiness size={15} aria-hidden />
            <span className={cx("", "expwdth")}>{job.experience.replace("years", "Yrs")}</span>
          </span>
          <span className={cx("", "sal")}>
            <IndianRupee size={15} aria-hidden />
            <span>{job.salary ?? "Not disclosed"}</span>
          </span>
          <span className={cx("", "loc")}>
            <MapPin size={15} aria-hidden />
            <span className={cx("", "locWdth")}>
              {job.workplace === "On-site" ? "" : `${job.workplace} - `}
              {job.location}
            </span>
          </span>
        </div>
        <p className={cx("nk-card__text", "job-desc")}>
          <FileText size={15} aria-hidden />
          {job.about}
        </p>
        <ul className={cx("nk-tags", "tags-gt")}>
          {job.skills.map((skill) => (
            <li key={skill} className={cx("", "tag-li")}>
              {skill}
            </li>
          ))}
        </ul>
        <footer>
          <span className={cx("nk-muted", "job-post-day")}>{job.posted}</span>
          {appliedAt ? <span className="nk-applied">Applied</span> : <SaveButton job={job} />}
        </footer>
      </div>
    </article>
  );
}
