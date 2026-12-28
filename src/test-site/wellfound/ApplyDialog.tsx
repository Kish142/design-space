import { useEffect, useRef, useState } from "react";

import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplicationForm } from "./ApplicationForm";
import type { WellfoundJob } from "./jobs";

interface ApplyDialogProps {
  job: WellfoundJob;
  sending: boolean;
  error: string;
  onSend: () => void;
  onClose: () => void;
}

export function ApplyDialog({ job, onClose, ...form }: ApplyDialogProps) {
  const { cx, data } = useMarkup();
  const [ready, setReady] = useState(() => useTestSite.getState().settings.steps === "instant");
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), 2000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <dialog
      ref={ref}
      className={cx("wf-dialog", "ReactModal__Content")}
      aria-label={`Apply to ${job.company}`}
      {...data({ "data-test": "JobApplication-Modal" })}
      onCancel={(event) => {
        event.preventDefault();
        if (!form.sending) onClose();
      }}
    >
      {ready && (
        <ApplicationForm
          job={job}
          submitLabel="Send application"
          submitHook="JobApplicationModal--SubmitButton"
          onCancel={onClose}
          {...form}
        />
      )}
    </dialog>
  );
}
