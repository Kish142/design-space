import { useState } from "react";

import { ApplicationForm } from "./ApplicationForm";
import { ApplyDialog } from "./ApplyDialog";
import { hasForm, type WellfoundJob } from "./jobs";
import { useUndo, useWellfoundApply } from "./useWellfoundApply";

interface ApplyAreaProps {
  job: WellfoundJob;
  /** Shows the form in the page instead of in a dialog. */
  inline?: boolean;
}

export function ApplyArea({ job, inline }: ApplyAreaProps) {
  const { applied, signedIn, sending, showsSuccess, error, signIn, send } = useWellfoundApply(job);
  const [open, setOpen] = useState(false);

  if (applied) {
    return (
      <div className="wf-form">
        {showsSuccess && (
          <p className="wf-notice is-success" role="status">
            Success! Your application has been sent.
          </p>
        )}
        <SentButton job={job} onUndo={() => setOpen(false)} />
      </div>
    );
  }
  if (job.blocked) {
    return (
      <div className="wf-form">
        <p className="wf-notice is-error">
          {job.company} is not accepting applications from your location.
        </p>
        <div className="wf-actions">
          <button type="button" className="wf-button" disabled>
            Apply
          </button>
        </div>
      </div>
    );
  }
  if (inline && signedIn && hasForm(job)) {
    return (
      <ApplicationForm
        job={job}
        submitLabel="Apply"
        submitHook="JobDescriptionSlideIn--SubmitButton"
        sending={sending}
        error={error}
        onSend={send}
      />
    );
  }

  const start = () => {
    if (!signedIn) signIn();
    else if (job.offsite) window.open(`/test-site/careers/jobs/${job.id}`, "_blank", "noopener");
    else if (hasForm(job)) setOpen(true);
    else send();
  };
  return (
    <div className="wf-form">
      <div className="wf-actions">
        <button type="button" className="wf-button" disabled={sending} onClick={start}>
          {sending && !open ? "Sending" : "Apply"}
        </button>
      </div>
      {error && !open && (
        <p className="wf-notice is-error" role="alert">
          {error}
        </p>
      )}
      {open && (
        <ApplyDialog
          job={job}
          sending={sending}
          error={error}
          onSend={send}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

/** Counts down while the application can be undone. Only then does it say Applied. */
function SentButton({ job, onUndo }: { job: WellfoundJob; onUndo: () => void }) {
  const { secondsLeft, undo } = useUndo(job);
  return (
    <div className="wf-actions">
      {secondsLeft > 0 ? (
        <button
          type="button"
          className="wf-button is-plain"
          onClick={() => {
            onUndo();
            undo();
          }}
        >
          Undo · {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
        </button>
      ) : (
        <button type="button" className="wf-button" disabled>
          ✓ Applied
        </button>
      )}
    </div>
  );
}
