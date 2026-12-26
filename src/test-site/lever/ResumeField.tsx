import { useState } from "react";

import type { TestSettings } from "../shared/store";
import { receiveFile } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";

const TYPES = [".pdf", ".doc", ".docx", ".rtf", ".txt"];
const MAX_MEGABYTES = 100;

export interface UploadedFile {
  id: string;
  name: string;
}

type Status = "idle" | "working" | "success" | "failure" | "oversize" | "error";

/** Every message is always in the page, and only styles hide it, as on the real form. */
const MESSAGES: [Status, string, string][] = [
  ["failure", "resume-upload-failure", "Couldn’t auto-read resume."],
  ["working", "resume-upload-working", "Analyzing resume..."],
  ["success", "resume-upload-success", "Success!"],
  ["oversize", "resume-upload-oversize", "File exceeds the maximum upload size of 100MB."],
];

interface ResumeFieldProps {
  file: UploadedFile | null;
  required: boolean;
  missing: boolean;
  parsing: TestSettings["parsing"];
  onChange: (file: UploadedFile | null) => void;
  onBusy: (busy: boolean) => void;
  onRead: () => void;
}

export function ResumeField(props: ResumeFieldProps) {
  const { file, required, missing, parsing, onChange, onBusy, onRead } = props;
  const { cx, data } = useMarkup();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const upload = async (chosen: File) => {
    onChange(null);
    if (chosen.size > MAX_MEGABYTES * 1024 * 1024) {
      setStatus("oversize");
      return;
    }
    onBusy(true);
    setStatus("idle");
    const showWorking = window.setTimeout(() => setStatus("working"), 0);
    try {
      const result = await receiveFile(chosen, TYPES, MAX_MEGABYTES);
      window.clearTimeout(showWorking);
      if (result.status === "ignored") setStatus("idle");
      if (result.status === "failed") {
        setMessage(result.message);
        setStatus("error");
      }
      if (result.status === "done") {
        onChange({ id: result.id, name: result.name });
        setStatus(parsing === "unreadable" ? "failure" : "success");
        if (parsing !== "unreadable") onRead();
      }
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
      setStatus("error");
    }
    onBusy(false);
  };

  return (
    <li className={cx("lv-question", "application-question resume")}>
      <div className={cx("lv-label", "application-label")}>
        Resume/CV {required && <Required />}
      </div>
      <div className={cx("lv-field", "application-field")}>
        <label
          className={cx("lv-button is-outline lv-attach", "postings-btn visible-resume-upload")}
        >
          <span className={cx("", "filename")}>{file?.name}</span>
          {!file && <span className={cx("", "default-label")}>ATTACH RESUME/CV</span>}
          <input
            id="resume-upload-input"
            name="resume"
            type="file"
            aria-label="Resume/CV"
            accept={TYPES.join(",")}
            className={cx("", "application-file-input invisible-resume-upload")}
            {...data({ "data-qa": "input-resume" })}
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              if (chosen) void upload(chosen);
              event.target.value = "";
            }}
          />
        </label>
        {MESSAGES.map(([name, hook, text]) => (
          <span
            key={name}
            className={cx(`lv-upload-message ${status === name ? "is-shown" : ""}`, hook)}
          >
            {text}
          </span>
        ))}
        {(status === "error" || (missing && !file)) && (
          <p className="lv-error" role="alert">
            {status === "error" ? message : "Please attach your resume."}
          </p>
        )}
      </div>
    </li>
  );
}

export function Required() {
  const { cx } = useMarkup();
  return <span className={cx("lv-required", "required")}>✱</span>;
}
