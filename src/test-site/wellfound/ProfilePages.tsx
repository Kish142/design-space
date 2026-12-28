import { FileText } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { useUpload } from "../shared/useUpload";
import { RESUME_PATH } from "./jobs";
import { AccountPage } from "./SiteFrame";

const PHOTO_TYPES = [".png", ".jpg", ".jpeg"];
const RESUME_FILE_TYPES = [".pdf", ".txt"];

/** The profile's first page. Its only file field is for a photo. */
export function ProfileEditPage() {
  const [photo, setPhoto] = useState("");
  return (
    <AccountPage title="Edit profile">
      <h1>Edit your profile</h1>
      <ProfileTabs />
      <p>
        <b>Test Candidate</b>, front end developer in Bengaluru
      </p>
      <FileField
        label="Upload a new photo"
        types={PHOTO_TYPES}
        onDone={({ name }) => setPhoto(name)}
      />
      {photo && <p>Photo: {photo}</p>}
    </AccountPage>
  );
}

/** The one resume of the account. Every application sends it. */
export function ResumePage() {
  const { id, resume } = useTestSite((state) => state.profiles[0]);
  const changeProfile = useTestSite((state) => state.changeProfile);
  const replaceUnsentResume = useTestSite((state) => state.replaceUnsentResume);

  return (
    <AccountPage title="Resume / CV">
      <h1>Edit your profile</h1>
      <ProfileTabs />
      <h2>Upload your recent resume or CV</h2>
      {resume ? (
        <p className="wf-file">
          <FileText size={20} aria-hidden /> <b>{resume.name}</b>
          <span className="wf-muted">Uploaded {timeAgo(resume.usedAt)}</span>
        </p>
      ) : (
        <p>You haven’t uploaded a resume.</p>
      )}
      <FileField
        label="Upload new file"
        types={RESUME_FILE_TYPES}
        onDone={(file) => {
          changeProfile(id, { resume: { ...file, usedAt: Date.now() } });
          replaceUnsentResume(file);
        }}
      />
    </AccountPage>
  );
}

function ProfileTabs() {
  return (
    <nav className="wf-actions" aria-label="Profile">
      <Link to="/wellfound/profile/edit">Profile</Link>
      <Link to={RESUME_PATH}>Resume / CV</Link>
    </nav>
  );
}

interface FileFieldProps {
  label: string;
  types: string[];
  onDone: (file: { id: string; name: string; size: number }) => void;
}

function FileField({ label, types, onDone }: FileFieldProps) {
  const { message, upload } = useUpload({ types, maxMegabytes: 5, onDone });
  return (
    <div className="wf-field">
      <label htmlFor="file">{label}</label>
      <input
        id="file"
        type="file"
        accept={types.join(",")}
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) void upload(chosen);
          event.target.value = "";
        }}
      />
      {message && (
        <p
          className={message === "Uploading" ? "" : "wf-error"}
          role={message === "Uploading" ? "status" : "alert"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
