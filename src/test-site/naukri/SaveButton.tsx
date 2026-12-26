import { Bookmark } from "lucide-react";

import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import type { NaukriJob } from "./jobs";

export function SaveButton({ job, outlined }: { job: NaukriJob; outlined?: boolean }) {
  const { cx } = useMarkup();
  const saved = useTestSite((state) => state.savedJobs.includes(job.id));
  const toggleSaved = useTestSite((state) => state.toggleSaved);
  return (
    <button
      type="button"
      className={cx(outlined ? "nk-button is-outline" : "nk-text-button", "save-job-button")}
      aria-pressed={saved}
      onClick={() => toggleSaved(job.id)}
    >
      {!outlined && <Bookmark size={16} aria-hidden fill={saved ? "currentColor" : "none"} />}
      {saved ? "Saved" : "Save"}
    </button>
  );
}
