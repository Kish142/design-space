import { BriefcaseBusiness, CircleCheck, MapPin, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { useQuickApply } from "../shared/useQuickApply";
import { ApplyDialog } from "./ApplyDialog";
import { FOUNDIT_JOBS, jobPath, type FounditJob } from "./jobs";

/** One job, shown beside the search results and on its own page. */
export function JobDetails({ job }: { job: FounditJob }) {
  const { cx, data } = useMarkup();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { settings, profiles, changeSettings } = useTestSite();
  const { appliedAt } = useApplication(job);
  const { status, apply } = useQuickApply(job, "Foundit-style");
  const [asking, setAsking] = useState(false);
  const [needsResume, setNeedsResume] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const send = () => {
    setAsking(false);
    if (settings.session === "expires") {
      changeSettings({ session: "signed-out" });
      goToLogin();
    } else apply();
  };

  const goToLogin = () =>
    navigate(`/foundit/rio/login?return_url=${encodeURIComponent(pathname + search)}`);

  const start = () => {
    if (job.apply === "external") {
      window.open(`/test-site/careers/jobs/${job.id}`, "_blank", "noopener");
    } else if (settings.session === "signed-out") goToLogin();
    else if (!profiles[0].resume && !job.steps?.includes("resume")) setNeedsResume(true);
    else if (job.steps) setAsking(true);
    else send();
  };

  const label = appliedAt
    ? "Applied"
    : status === "applying"
      ? "Applying"
      : job.apply === "quick"
        ? "Quick Apply"
        : "Apply Now";
  const applyButton = job.state !== "expired" && (
    <div className={cx("", "btnFunctionality")}>
      <div className={cx("", "applyBtnCont")}>
        <button
          type="button"
          className="fi-button"
          disabled={Boolean(appliedAt) || status === "applying"}
          {...data({ id: "applyNowBtn" })}
          onClick={start}
        >
          {job.apply === "quick" && !appliedAt && <Zap size={16} aria-hidden />}
          {label}
        </button>
      </div>
    </div>
  );

  return (
    <article>
      {/* Always in the page, so the title, the button and its ID exist twice, as on the real site. */}
      <div className={cx(`fi-sticky ${scrolled ? "is-shown" : ""}`, "jobHeaderScroll")}>
        <div className={cx("", "titleSection")}>
          <h1>{job.title}</h1>
          <p>{job.company}</p>
        </div>
        {applyButton}
      </div>

      <div ref={headerRef} className={cx("fi-job-header", "jdHeader")}>
        <h1 className={cx("", "jobTitle")}>{job.title}</h1>
        <p className={cx("", "companyName")}>{job.company}</p>
        <p className="fi-muted">
          {job.posted} • {job.applicants}
        </p>
      </div>
      <div className={cx("fi-highlights", "jdHighlights")}>
        <div className={cx("", "highlightsRow")}>
          <BriefcaseBusiness size={18} aria-hidden />
          <span>
            {job.experience} • {job.salary}
          </span>
        </div>
        <div className={cx("", "highlightsRow")}>
          <MapPin size={18} aria-hidden />
          <span>
            {job.location} ({job.workplace})
          </span>
        </div>
      </div>
      {job.state === "expired" && (
        <p className="fi-notice is-error">This job has expired. You can’t apply to it any more.</p>
      )}
      <div {...data({ id: "applyJobJD" })}>{applyButton}</div>
      {needsResume && (
        <p className="fi-notice is-error" role="alert">
          Add a resume to your profile before you apply.{" "}
          <Link to="/foundit/seeker/profile">Go to profile</Link>
        </p>
      )}
      {status === "error" && (
        <p className="fi-notice is-error" role="alert">
          Something went wrong and your application wasn’t sent. Please try again.
        </p>
      )}
      {status === "sent" && <SentMessage job={job} />}
      <Description job={job} />
      {asking && job.steps && (
        <ApplyDialog
          title={job.title}
          steps={job.steps}
          onClose={() => setAsking(false)}
          onComplete={send}
        />
      )}
    </article>
  );
}

/** Says that the application was sent, and names other jobs right below. */
function SentMessage({ job }: { job: FounditJob }) {
  const others = FOUNDIT_JOBS.filter(
    (other) => other.id !== job.id && other.apply === "quick" && !other.state,
  );
  return (
    <section className="fi-notice" role="status">
      <h2>
        <CircleCheck size={20} aria-hidden /> Application Sent
      </h2>
      <p>You have successfully applied to this job. Here are some like it:</p>
      <ul className="fi-others">
        {others.slice(0, 3).map((other) => (
          <li key={other.id}>
            <span>
              {other.title}, {other.company}
            </span>
            <Link to={jobPath(other)}>View job</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Description({ job }: { job: FounditJob }) {
  const { cx } = useMarkup();
  const [loaded, setLoaded] = useState(!job.descriptionDelay);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  return (
    <section className="fi-description" aria-busy={!loaded}>
      <h2>Job Description</h2>
      {loaded ? (
        <div className={cx("fi-text", "jobDescription")}>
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
      ) : (
        <p role="status">Loading description</p>
      )}
      <h2>Skills</h2>
      <ul className="fi-skills">
        {job.skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    </section>
  );
}
