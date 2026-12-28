import { FileText } from "lucide-react";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { RESUME_TYPES } from "../shared/upload";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { useUpload } from "../shared/useUpload";
import { INSTAHYRE_JOBS, type InstahyreJob } from "./jobs";
import { AccountPage } from "./SiteFrame";

export function InstahyreProfilePage() {
  return (
    <AccountPage title="Profile">
      <h1>Test Candidate</h1>
      <p>Front end developer, 4 years of experience, Bangalore</p>
      <ProfileResume />
    </AccountPage>
  );
}

/** The one resume of the profile. Every application sends it. */
function ProfileResume() {
  const { data } = useMarkup();
  const profile = useTestSite((state) => state.profiles[0]);
  const changeProfile = useTestSite((state) => state.changeProfile);
  const { message, upload } = useUpload({
    types: RESUME_TYPES,
    maxMegabytes: 5,
    onDone: (file) => changeProfile(profile.id, { resume: { ...file, usedAt: Date.now() } }),
  });
  const { resume } = profile;

  return (
    <section className="ih-resume">
      <h2>Resume</h2>
      {resume ? (
        <p>
          <FileText size={20} aria-hidden /> <b>{resume.name}</b>
          <span className="ih-muted">Uploaded {timeAgo(resume.usedAt)}</span>
        </p>
      ) : (
        <p>Your profile has no resume.</p>
      )}
      <label>
        {resume ? "Upload a new resume" : "Upload resume"}
        <input
          type="file"
          accept={RESUME_TYPES.join(",")}
          {...data({ id: "resume-input" })}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
      </label>
      {message && (
        <p
          className={message === "Uploading" ? "" : "ih-error"}
          role={message === "Uploading" ? "status" : "alert"}
        >
          {message}
        </p>
      )}
    </section>
  );
}

/** What recruiters did with each application. */
export function ActivityPage() {
  return (
    <AccountPage title="Activity">
      <h1>Activity</h1>
      <div className="ih-list">
        {INSTAHYRE_JOBS.map((job) => (
          <ActivityRow key={job.id} job={job} />
        ))}
      </div>
    </AccountPage>
  );
}

function ActivityRow({ job }: { job: InstahyreJob }) {
  const { appliedAt } = useApplication(job);
  if (!appliedAt) return null;
  return (
    <div className="ih-row">
      <h2>
        {job.company} - {job.title}
      </h2>
      <span>{job.activity ?? "Not viewed yet"}</span>
    </div>
  );
}
