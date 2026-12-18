import { useId } from "react";
import { Award, CalendarClock, Check, CircleCheck, CircleX, Clock3, LogOut, Send } from "lucide-react";
import { statusLabels } from "../application-data";
import type { ApplicationStatus } from "../application.types";

const options = [
  { status: "applied", Icon: Send, description: "Application submitted" },
  { status: "shortlisted", Icon: CircleCheck, description: "Selected for further review" },
  { status: "interviewing", Icon: CalendarClock, description: "Interview process underway" },
  { status: "offer", Icon: Award, description: "Received a job offer" },
  { status: "accepted", Icon: Check, description: "Accepted the job offer" },
  { status: "rejected", Icon: CircleX, description: "Application not moving forward" },
  { status: "on-hold", Icon: Clock3, description: "Application temporarily paused" },
  { status: "withdrawn", Icon: LogOut, description: "Withdrawn from consideration" },
] as const;

export function ApplicationStatusOptions({ value, currentStatus, onChange }: {
  value: ApplicationStatus;
  currentStatus?: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
}) {
  const name = useId();
  return (
    <fieldset className="ja-status-options" data-design-id="job-status-options">
      <legend>Application status</legend>
      <div className="ja-status-option-grid">
        {options.map(({ status, Icon, description }) => (
          <label key={status} className="ja-status-option" data-status={status} data-selected={value === status} data-design-id={`job-status-radio-${status}`}>
            <span className="ja-status-option-icon"><Icon size={17} strokeWidth={1.8} aria-hidden="true"/></span>
            <span className="ja-status-option-copy">
              <span className="ja-status-option-title">{statusLabels[status]}{currentStatus === status && <span className="ja-status-current">Current</span>}</span>
              <span className="ja-status-option-description">{description}</span>
            </span>
            <input
              type="radio"
              name={name}
              value={status}
              checked={value === status}
              onChange={() => onChange(status)}
              aria-label={statusLabels[status] + (currentStatus === status ? ", current status" : "")}
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
