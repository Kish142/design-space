import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { ApplySection } from "./ApplySection";
import { JobHeader, JobText } from "./JobText";
import type { InstahyreJob } from "./jobs";

export function JobDialog({ job, onClose }: { job: InstahyreJob; onClose: () => void }) {
  const { cx } = useMarkup();
  const setApplication = useTestSite((state) => state.setApplication);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={cx("ih-dialog", "candidate-apply-modal")}
      aria-label={`${job.title} at ${job.company}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={cx("ih-job", "application-modal-wrap")}>
        <button
          type="button"
          className={cx("ih-close", "application-modal-close")}
          aria-label="Close"
          onClick={onClose}
        >
          <X size={20} aria-hidden />
        </button>
        <JobHeader job={job} />
        <JobText job={job} />
        <ApplySection
          job={job}
          label="Apply"
          onQuiet={onClose}
          onNotInterested={() => {
            setApplication(job.id, { dismissed: true });
            onClose();
          }}
        />
      </div>
    </dialog>
  );
}
