import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useMarkup } from "../shared/useMarkup";
import { useQuickApply } from "../shared/useQuickApply";
import { loginPath, type InstahyreJob } from "./jobs";

interface ApplySectionProps {
  job: InstahyreJob;
  label: string;
  onQuiet?: () => void;
  onNotInterested?: () => void;
}

/** One click sends the profile with its resume, and the button's text becomes the confirmation. */
export function ApplySection({ job, label, onQuiet, onNotInterested }: ApplySectionProps) {
  const { cx } = useMarkup();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { settings, profiles, changeSettings } = useTestSite();
  const { appliedAt } = useApplication(job);
  const { status, apply } = useQuickApply(job, "Instahyre-style", { onQuiet });
  const [asking, setAsking] = useState(false);
  const [needsResume, setNeedsResume] = useState(false);

  const send = () => {
    setAsking(false);
    if (settings.session === "expires") {
      changeSettings({ session: "signed-out" });
      navigate(loginPath(pathname + search));
    } else apply();
  };

  const start = () => {
    if (settings.session === "signed-out") navigate(loginPath(pathname + search));
    else if (!profiles[0].resume) setNeedsResume(true);
    else if (job.questions) setAsking(true);
    else send();
  };

  if (asking && job.questions) {
    return <Questions questions={job.questions} onCancel={() => setAsking(false)} onSend={send} />;
  }
  return (
    <div className={cx("ih-apply", "apply-button")}>
      <button
        type="button"
        className={`ih-button ${appliedAt ? "is-sent" : ""}`}
        disabled={Boolean(appliedAt) || status === "applying"}
        onClick={start}
      >
        {appliedAt ? "✓ Application sent!" : status === "applying" ? "Applying" : label}
      </button>
      {appliedAt ? (
        <span className="ih-muted">{new Date(appliedAt).toLocaleDateString()}</span>
      ) : (
        onNotInterested && (
          <button
            type="button"
            className="ih-button is-outline"
            disabled={status === "applying"}
            onClick={onNotInterested}
          >
            Not interested
          </button>
        )
      )}
      {status === "sent" && (
        <p className="ih-notice" role="status">
          Application successful
        </p>
      )}
      {status === "error" && (
        <p className="ih-notice is-error" role="alert">
          Something went wrong and your application wasn’t sent. Please try again.
        </p>
      )}
      {needsResume && (
        <p className="ih-notice is-error" role="alert">
          Add a resume to your profile before you apply.{" "}
          <Link to="/instahyre/candidate/profile">Go to profile</Link>
        </p>
      )}
    </div>
  );
}

interface QuestionsProps {
  questions: NonNullable<InstahyreJob["questions"]>;
  onCancel: () => void;
  onSend: () => void;
}

function Questions({ questions, onCancel, onSend }: QuestionsProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSend();
  };
  return (
    <form className="ih-questions" onSubmit={submit}>
      <h3>The recruiter wants to know</h3>
      {questions.map(({ id, label, kind, options = [] }) =>
        kind === "radio" ? (
          <fieldset key={id}>
            <legend>{label}</legend>
            {options.map((option) => (
              <label key={option}>
                <input type="radio" name={id} value={option} required />
                {option}
              </label>
            ))}
          </fieldset>
        ) : (
          <div key={id}>
            <label htmlFor={id}>{label}</label>
            <textarea id={id} name={id} rows={3} required />
          </div>
        ),
      )}
      <div className="ih-apply">
        <button type="submit" className="ih-button">
          Send application
        </button>
        <button type="button" className="ih-button is-outline" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
