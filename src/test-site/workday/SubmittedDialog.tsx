import { useEffect, useRef } from "react";

import { useMarkup } from "../shared/useMarkup";
import type { WorkdayJob } from "./jobs";

export function SubmittedDialog({ job, onClose }: { job: WorkdayJob; onClose: () => void }) {
  const { data } = useMarkup();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="wd-dialog"
      aria-labelledby="wd-submitted"
      {...data({ "data-automation-id": "congratulationsPopup" })}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="wd-submitted">Application Submitted</h2>
      <p>
        Thank you for applying to {job.title} at {job.company}.
      </p>
      <button type="button" className="wd-button" onClick={onClose}>
        View My Applications
      </button>
    </dialog>
  );
}
