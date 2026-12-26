import { FileText } from "lucide-react";

import { timeAgo } from "../shared/format";
import { useTestSite } from "../shared/store";
import { RESUME_TYPES } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";
import { useUpload } from "../shared/useUpload";

const TYPES = [...RESUME_TYPES, ".rtf", ".txt"];

/** The one resume of the profile. Replacing it changes what every later application sends. */
export function ProfileResume({ onBusy }: { onBusy?: (busy: boolean) => void }) {
  const { data } = useMarkup();
  const profile = useTestSite((state) => state.profiles[0]);
  const changeProfile = useTestSite((state) => state.changeProfile);
  const { message, upload } = useUpload({
    types: TYPES,
    maxMegabytes: 6,
    onDone: (file) => changeProfile(profile.id, { resume: { ...file, usedAt: Date.now() } }),
    onBusy,
  });
  const { resume } = profile;

  return (
    <div className="fi-resume">
      {resume ? (
        <p>
          <FileText size={20} aria-hidden />
          <span>
            <b>{resume.name}</b>
            <small className="fi-muted">Uploaded {timeAgo(resume.usedAt)}</small>
          </span>
        </p>
      ) : (
        <p>Your profile has no resume.</p>
      )}
      <label>
        {resume ? "Replace resume" : "Upload resume"}
        <input
          type="file"
          accept={TYPES.join(",")}
          {...data({ id: "resumeUpload" })}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
      </label>
      {message && (
        <p
          className={message === "Uploading" ? "" : "fi-error"}
          role={message === "Uploading" ? "status" : "alert"}
        >
          {message}
        </p>
      )}
    </div>
  );
}
