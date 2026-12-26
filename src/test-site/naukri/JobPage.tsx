import { BriefcaseBusiness, CircleCheck, IndianRupee, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { useTestSite, type SiteProfile } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { ApplyChat } from "./ApplyChat";
import { findNaukriJob, listingPath, NAUKRI_JOBS, type NaukriJob } from "./jobs";
import { ProfileChooser } from "./ProfileChooser";
import { SaveButton } from "./SaveButton";
import { CompanyLogo, SiteFrame } from "./SiteFrame";
import { SignInDialog } from "./SignInDialog";
import { useDirectApply } from "./useDirectApply";

export function JobPage() {
  const { listing = "" } = useParams();
  const id = /^job-listings-(?:.*-)?(\d+)$/.exec(listing)?.[1];
  const job = findNaukriJob(id);

  if (!job) {
    return (
      <SiteFrame title="Job not found | testjobs.in">
        <main className="nk-narrow">
          <div className="nk-box">
            <h1>We couldn’t find this job</h1>
            <p>
              It may have been removed. <Link to="/naukri/jobs">See other jobs</Link>
            </p>
          </div>
        </main>
      </SiteFrame>
    );
  }
  return (
    <SiteFrame title={`${job.title} - ${job.company} - ${job.location} - ${job.experience}`}>
      <JobDetails key={job.id} job={job} />
    </SiteFrame>
  );
}

function JobDetails({ job }: { job: NaukriJob }) {
  const { cx, data } = useMarkup();
  const navigate = useNavigate();
  const { appliedAt, interested } = useApplication(job);
  const { settings, profiles, setApplication } = useTestSite();
  const { status, apply } = useDirectApply();
  const [dialog, setDialog] = useState<"sign-in" | "profile" | null>(null);
  const [chatProfile, setChatProfile] = useState<SiteProfile | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const signedOut = settings.account === "signed-out";

  const continueWith = (profile: SiteProfile) => {
    setDialog(null);
    if (job.questions && settings.account === "normal") setChatProfile(profile);
    else apply([job], profile);
  };

  const openCompanySite = () => {
    if (job.apply === "company-tab") {
      window.open(`/test-site/careers/jobs/${job.id}`, "_blank", "noopener");
      return;
    }
    const query = new URLSearchParams({
      strJobsarr: JSON.stringify([job.id]),
      multiApplyResp: JSON.stringify({ [job.id]: 200 }),
    });
    navigate(`/naukri/myapply/showAcp?${query}`);
  };

  const applyButtons = appliedAt ? (
    <span
      className={cx("nk-applied is-large", "already-applied-layer")}
      {...data({ id: "already-applied" })}
    >
      <CircleCheck size={18} aria-hidden /> Applied
    </span>
  ) : job.state === "expired" ? null : signedOut ? (
    <>
      <button type="button" className="nk-button is-outline" onClick={() => setDialog("sign-in")}>
        Register to apply
      </button>
      <button type="button" className="nk-button" onClick={() => setDialog("sign-in")}>
        Login to apply
      </button>
    </>
  ) : job.apply === "walk-in" ? (
    <button
      type="button"
      className={cx("nk-button", "walkin-button")}
      {...data({ id: "walkin-button" })}
      disabled={interested}
      onClick={() => setApplication(job.id, { interested: true })}
    >
      {interested ? "Interest shared" : "I am interested"}
    </button>
  ) : job.apply === "direct" ? (
    <button
      type="button"
      className={cx("nk-button", "apply-button")}
      {...data({ id: "apply-button" })}
      disabled={status === "applying"}
      onClick={() => (profiles.length > 1 ? setDialog("profile") : continueWith(profiles[0]))}
    >
      {status === "applying" ? "Applying…" : "Apply"}
    </button>
  ) : (
    <button
      type="button"
      className={cx("nk-button", "company-site-button")}
      {...data({ id: "company-site-button" })}
      onClick={openCompanySite}
    >
      Apply on company site
    </button>
  );

  return (
    <>
      {settings.markup === "classic" && <JobData job={job} />}
      {/* Always in the page, so the apply button and its ID exist twice, as on the real site. */}
      <div className={`nk-sticky ${scrolled ? "is-visible" : ""}`}>
        <div>
          <span>
            <strong>{job.title}</strong>
            <br />
            {job.company}
          </span>
          <div className="nk-actions">{applyButtons}</div>
        </div>
      </div>

      <main className="nk-job-layout">
        <div>
          <section
            ref={headerRef}
            className={cx("nk-box", "styles_jhc__container")}
            {...data({ id: "job_header" })}
          >
            <div className="nk-card__head">
              <div>
                <h1 className={cx("nk-job-title", "styles_jd-header-title__rZwM1")}>{job.title}</h1>
                <div className={cx("nk-company", "styles_jd-header-comp-name__MvqAI")}>
                  <a href="#company" onClick={(event) => event.preventDefault()}>
                    {job.company}
                  </a>
                  {job.rating && (
                    <span className={cx("nk-rating", "styles_amb-rating__4UyFL")}>
                      ★ {job.rating}
                    </span>
                  )}
                </div>
                {job.hiringFor && <p className="nk-muted">Hiring for {job.hiringFor}</p>}
              </div>
              <CompanyLogo company={job.company} color={job.color} />
            </div>
            <div className="nk-facts">
              <div className={cx("", "styles_jhc__exp__k_giM")}>
                <BriefcaseBusiness size={16} aria-hidden />
                <span>{job.experience}</span>
              </div>
              <div className={cx("", "styles_jhc__salary__jdfEC")}>
                <IndianRupee size={16} aria-hidden />
                <span>{job.salary ?? "Not Disclosed"}</span>
              </div>
            </div>
            <div className={cx("nk-facts", "styles_jhc__loc___Du2H")}>
              <div>
                <MapPin size={16} aria-hidden />
                <span className={cx("", "styles_jhc__location__W_pVs")}>
                  {job.workplace === "On-site" ? "" : `${job.workplace} - `}
                  {job.location}
                </span>
              </div>
            </div>
            {job.walkIn && (
              <dl className="nk-walk-in">
                <dt>Time and Venue</dt>
                <dd>
                  {job.walkIn.time}
                  <br />
                  {job.walkIn.venue}
                </dd>
                <dt>Contact</dt>
                <dd>{job.walkIn.contact}</dd>
              </dl>
            )}
            <div className="nk-job-foot">
              <div className={cx("nk-muted", "styles_jhc__jd-stats__KrId0")}>
                <span>Posted: {job.posted}</span>
                <span>Openings: {job.openings}</span>
                <span>Applicants: {job.applicants}</span>
              </div>
              <div className="nk-actions">
                {!appliedAt && !signedOut && <SaveButton job={job} outlined />}
                {applyButtons}
              </div>
            </div>
            {job.state === "expired" && (
              <p className="nk-notice is-error">
                This job has expired and no longer takes applications.
              </p>
            )}
            {interested && (
              <p className="nk-notice" role="status">
                Your interest was shared with the recruiter. Visit the venue at the time above.
              </p>
            )}
            {status === "error" && (
              <p className="nk-notice is-error" role="alert">
                There was an error while processing your request. Please try again later.
              </p>
            )}
            {status === "limit" && (
              <p className="nk-notice is-error" role="alert">
                Your daily quota has been exhausted. Save this job and apply tomorrow.
              </p>
            )}
          </section>
          <JobDescription job={job} />
        </div>

        <aside className="nk-box nk-similar" aria-label="Similar jobs">
          <h2>Jobs you might be interested in</h2>
          {NAUKRI_JOBS.filter((other) => other.id !== job.id && !other.state)
            .slice(0, 4)
            .map((other) => (
              <a
                key={other.id}
                href={`/test-site${listingPath(other)}`}
                target="_blank"
                rel="noreferrer"
              >
                <strong>{other.title}</strong>
                <span>{other.company}</span>
                <span className="nk-muted">
                  {other.location} · {other.posted}
                </span>
              </a>
            ))}
        </aside>
      </main>

      {dialog === "sign-in" && <SignInDialog onClose={() => setDialog(null)} />}
      {dialog === "profile" && (
        <ProfileChooser onChoose={continueWith} onClose={() => setDialog(null)} />
      )}
      {chatProfile && job.questions && (
        <ApplyChat
          questions={job.questions}
          onClose={() => setChatProfile(null)}
          onComplete={() => {
            setChatProfile(null);
            apply([job], chatProfile);
          }}
        />
      )}
      {status === "applied" && (
        <div className="nk-toast" role="status">
          <CircleCheck size={20} aria-hidden />
          <span className={cx("", "apply-message")}>
            You have successfully applied to ‘{job.title}’
          </span>
        </div>
      )}
    </>
  );
}

function JobDescription({ job }: { job: NaukriJob }) {
  const { cx } = useMarkup();
  const [loaded, setLoaded] = useState(!job.descriptionDelay);

  useEffect(() => {
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), job.descriptionDelay);
    return () => window.clearTimeout(timer);
  }, [loaded, job.descriptionDelay]);

  return (
    <section
      className={cx("nk-box", "styles_job-desc-container__txpYf")}
      aria-busy={!loaded}
      aria-label="Job description"
    >
      <h2>Job description</h2>
      {loaded ? (
        <>
          <div className={cx("nk-description", "styles_JDC__dang-inner-html__h0K4t")}>
            <p>{job.about}</p>
            {job.responsibilities.length > 0 && (
              <>
                <p>
                  <strong>Roles and Responsibilities</strong>
                </p>
                <ul>
                  {job.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
            {job.requirements.length > 0 && (
              <>
                <p>
                  <strong>Desired Candidate Profile</strong>
                </p>
                <ul>
                  {job.requirements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <dl className={cx("nk-details", "styles_other-details__oEN4O")}>
            {[
              ["Role", job.role],
              ["Industry Type", job.industry],
              ["Employment Type", "Full Time, Permanent"],
              ["Education", job.education],
            ].map(([label, value]) => (
              <div key={label} className={cx("", "styles_details__Y424J")}>
                <dt>{label}:</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <h3>Key Skills</h3>
          <ul className={cx("nk-chips", "styles_key-skill__GIPn_")}>
            {job.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </>
      ) : (
        <div className="nk-skeleton" aria-label="Loading job description">
          <span />
          <span />
          <span />
        </div>
      )}
    </section>
  );
}

/** The job data many listings embed for search engines. */
function JobData({ job }: { job: NaukriJob }) {
  const content = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [job.about, ...job.responsibilities, ...job.requirements].join("\n"),
    identifier: { "@type": "PropertyValue", name: job.company, value: job.id },
    hiringOrganization: { "@type": "Organization", name: job.company },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: job.location, addressCountry: "IN" },
    },
    skills: job.skills,
    employmentType: "FULL_TIME",
  }).replaceAll("<", "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: content }} />;
}
