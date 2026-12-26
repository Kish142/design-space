import { FileText, Trash2 } from "lucide-react";
import { useState } from "react";

import { openFile } from "../shared/files";
import { useTestSite, type SiteProfile } from "../shared/store";
import { receiveFile, RESUME_TYPES } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";
import { SignInDialog } from "./SignInDialog";
import { SiteFrame } from "./SiteFrame";

const PROFILE_TYPES = [...RESUME_TYPES, ".rtf"];

const formatDate = (time: number) =>
  new Date(time).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

export function ProfilePage() {
  const { profiles, settings } = useTestSite();
  const [activeId, setActiveId] = useState(profiles[0].id);
  const [askSignIn, setAskSignIn] = useState(false);
  const active = profiles.find((profile) => profile.id === activeId) ?? profiles[0];

  if (settings.account === "signed-out") {
    return (
      <SiteFrame title="Login | testjobs.in">
        <main className="nk-narrow">
          <div className="nk-box">
            <h1>Sign in to see your profile</h1>
            <button type="button" className="nk-button" onClick={() => setAskSignIn(true)}>
              Sign in
            </button>
          </div>
        </main>
        {askSignIn && <SignInDialog onClose={() => setAskSignIn(false)} />}
      </SiteFrame>
    );
  }

  return (
    <SiteFrame title="Profile | testjobs.in">
      <main className="nk-narrow">
        <section className="nk-box">
          <h1>Test Candidate</h1>
          <p>4 years of experience · Bengaluru</p>
          <p className="nk-muted">Mail and phone number verified</p>
        </section>
        {profiles.length > 1 && (
          <div className="nk-tabs" role="group" aria-label="Your profiles">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                aria-pressed={profile.id === active.id}
                onClick={() => setActiveId(profile.id)}
              >
                {profile.name}
              </button>
            ))}
          </div>
        )}
        <ProfileResume key={`${active.id}-resume`} profile={active} />
        <ProfileHeadline key={`${active.id}-headline`} profile={active} />
      </main>
    </SiteFrame>
  );
}

function ProfileResume({ profile }: { profile: SiteProfile }) {
  const { cx, data } = useMarkup();
  const changeProfile = useTestSite((state) => state.changeProfile);
  const ignoresFiles = useTestSite((state) => state.settings.upload === "ignored");
  const [message, setMessage] = useState<{ kind: "busy" | "done" | "error"; text: string } | null>(
    null,
  );
  const { resume } = profile;
  const busy = message?.kind === "busy";

  const upload = async (file: File) => {
    setMessage(ignoresFiles ? null : { kind: "busy", text: "Uploading…" });
    try {
      const result = await receiveFile(file, PROFILE_TYPES);
      if (result.status === "failed") setMessage({ kind: "error", text: result.message });
      if (result.status !== "done") return;
      const { id, name, size } = result;
      changeProfile(profile.id, { resume: { id, name, size, usedAt: Date.now() } });
      setMessage({ kind: "done", text: "Resume has been successfully uploaded." });
    } catch {
      setMessage({ kind: "error", text: "Your file couldn’t be uploaded. Please try again." });
    }
  };

  return (
    <section className={cx("nk-box", "attachCV")}>
      <h2>Resume</h2>
      {resume ? (
        <div className="nk-file">
          <FileText size={22} aria-hidden />
          <div>
            <button
              type="button"
              className="nk-text-button"
              onClick={() => void openFile(resume.id, resume.name)}
            >
              {resume.name}
            </button>
            <div className={cx("nk-muted", "updateOn")}>
              Uploaded on {formatDate(resume.usedAt)}
            </div>
          </div>
          <button
            type="button"
            className="nk-icon-button"
            aria-label="Delete resume"
            {...data({ "data-title": "delete-resume" })}
            onClick={() => {
              changeProfile(profile.id, { resume: null });
              setMessage(null);
            }}
          >
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      ) : (
        <p>You haven’t uploaded a resume. Recruiters look for candidates with one.</p>
      )}
      <div className="nk-upload">
        <input
          {...data({ id: "attachCV" })}
          type="file"
          aria-label={resume ? "Update resume" : "Upload resume"}
          accept={PROFILE_TYPES.join(",")}
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
        <span className="nk-button is-outline" aria-hidden>
          {resume ? "Update resume" : "Upload resume"}
        </span>
        <p className="nk-muted">Supported formats: doc, docx, rtf, pdf, up to 2 MB</p>
      </div>
      {message && (
        <p
          className={`nk-notice ${message.kind === "error" ? "is-error" : ""}`}
          role={message.kind === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}

function ProfileHeadline({ profile }: { profile: SiteProfile }) {
  const { cx } = useMarkup();
  const changeProfile = useTestSite((state) => state.changeProfile);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className={cx("nk-box", "resumeHeadline")}
      onSubmit={(event) => {
        event.preventDefault();
        const headline = String(new FormData(event.currentTarget).get("headline")).trim();
        changeProfile(profile.id, { headline });
        setSaved(true);
      }}
    >
      <h2>
        <label htmlFor="resumeHeadlineTxt">Resume headline</label>
      </h2>
      <textarea
        id="resumeHeadlineTxt"
        name="headline"
        rows={3}
        required
        maxLength={250}
        defaultValue={profile.headline}
        onChange={() => setSaved(false)}
      />
      <button type="submit" className="nk-button">
        Save
      </button>
      {saved && (
        <span role="status" className="nk-muted">
          Headline saved
        </span>
      )}
    </form>
  );
}
