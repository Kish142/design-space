import { LoaderCircle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { receiveFile } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";

const TYPES = [".pdf", ".doc", ".docx", ".odt", ".rtf", ".txt", ".md"];
const MAX_MEGABYTES = 50;

export interface UploadedFile {
  id: string;
  name: string;
}

/** Sends a chosen file. A failure is reported through a short message, never beside the field. */
function useUpload(
  onDone: (file: UploadedFile) => void,
  onFailed: (message: string) => void,
  onBusy: (busy: boolean) => void,
) {
  const [uploading, setUploading] = useState(false);
  const upload = async (chosen: File) => {
    onBusy(true);
    const showUploading = window.setTimeout(() => setUploading(true), 0);
    try {
      const result = await receiveFile(chosen, TYPES, MAX_MEGABYTES);
      if (result.status === "failed") onFailed(result.message);
      if (result.status === "done") onDone({ id: result.id, name: result.name });
    } catch {
      onFailed("Your file couldn’t be uploaded. Please try again.");
    }
    window.clearTimeout(showUploading);
    setUploading(false);
    onBusy(false);
  };
  return { uploading, upload };
}

function Spinner({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="as-spinner">
      <LoaderCircle size={20} aria-hidden />
    </span>
  );
}

interface FileUploadProps {
  path: string;
  label: string;
  required?: boolean;
  file: UploadedFile | null;
  onChange: (file: UploadedFile | null) => void;
  onFailed: (message: string) => void;
  onBusy: (busy: boolean) => void;
}

export function FileUpload(props: FileUploadProps) {
  const { path, label, required, file, onChange, onFailed, onBusy } = props;
  const { cx } = useMarkup();
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploading, upload } = useUpload(onChange, onFailed, onBusy);

  return (
    <div className={cx("as-drop", "ashby-application-form-input-file")}>
      <input
        ref={inputRef}
        id={path}
        type="file"
        tabIndex={-1}
        aria-required={required}
        accept={TYPES.join(",")}
        className="as-hidden-input"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) void upload(chosen);
          event.target.value = "";
        }}
      />
      {uploading && <Spinner label="Uploading" />}
      {file && !uploading && (
        <div className={cx("as-file", "ashby-application-form-input-file-item")}>
          <span>{file.name}</span>
          <button
            type="button"
            aria-label={`Delete ${file.name}`}
            className={cx("as-icon-button", "ashby-application-form-input-file-item-delete")}
            onClick={() => onChange(null)}
          >
            <Trash2 size={18} aria-hidden />
          </button>
        </div>
      )}
      <button
        type="button"
        className="as-button is-outline"
        aria-label={`${file ? "Replace" : "Upload File"}: ${label}`}
        onClick={() => inputRef.current?.click()}
      >
        {file ? "Replace" : "Upload File"}
      </button>
      <p className="as-muted">or drag and drop here</p>
    </div>
  );
}

interface AutofillBoxProps {
  canRead: boolean;
  onRead: () => void;
  onFailed: (message: string) => void;
  onBusy: (busy: boolean) => void;
}

/** Reads a resume into the form. The file is not kept, so the Resume field stays empty. */
export function AutofillBox({ canRead, onRead, onFailed, onBusy }: AutofillBoxProps) {
  const { cx, data } = useMarkup();
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<"none" | "positive" | "negative">("none");
  const { uploading, upload } = useUpload(
    () => {
      setResult(canRead ? "positive" : "negative");
      if (canRead) onRead();
    },
    (message) => {
      setResult("negative");
      onFailed(message);
    },
    onBusy,
  );

  return (
    <div
      className={cx("as-autofill", "ashby-application-form-autofill-pane")}
      {...data({ "data-highlight": result })}
    >
      <div
        className={cx("", "ashby-application-form-autofill-input-root")}
        {...data({ "data-state": uploading ? "loading" : "default" })}
      >
        {/* This input comes before the Resume field and has no label, as on the real form. */}
        <input
          ref={inputRef}
          type="file"
          tabIndex={-1}
          hidden
          accept={TYPES.join(",")}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            setResult("none");
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
        <h3 className={cx("", "ashby-application-form-autofill-input-title")}>
          Autofill from resume
        </h3>
        <p className={cx("as-muted", "ashby-application-form-autofill-input-description")}>
          Upload your resume here to autofill key application fields.
        </p>
        {uploading && <Spinner label="Reading your resume" />}
        {result !== "none" && (
          <p role="status">
            {result === "positive"
              ? "Your form has been filled in from your resume."
              : "We couldn’t read your resume. Please fill in the form yourself."}
          </p>
        )}
        <button
          type="button"
          className="as-button is-outline"
          aria-label="Upload file: Autofill from resume"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          Upload file
        </button>
      </div>
    </div>
  );
}
