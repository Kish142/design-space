import { X } from "lucide-react";
import { useState } from "react";

import { receiveFile } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";

export type Attachment = { id: string; name: string } | { text: string };

const TYPES = [".pdf", ".doc", ".docx", ".txt", ".rtf"];

interface FileFieldProps {
  id: "resume" | "cover_letter";
  label: string;
  required: boolean;
  value: Attachment | null;
  error: string | undefined;
  onChange: (value: Attachment | null) => void;
  onBusy: (busy: boolean) => void;
}

export function FileField({ id, label, required, value, error, onChange, onBusy }: FileFieldProps) {
  const { cx } = useMarkup();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);

  const changeBusy = (next: boolean) => {
    setBusy(next);
    onBusy(next);
  };

  const upload = async (file: File) => {
    setMessage(null);
    const showBusy = window.setTimeout(() => changeBusy(true), 0);
    try {
      const result = await receiveFile(file, TYPES, 100);
      if (result.status === "done") onChange({ id: result.id, name: result.name });
      if (result.status === "failed") setMessage(result.message);
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
    }
    window.clearTimeout(showBusy);
    changeBusy(false);
  };

  const attached = value && "name" in value ? value : null;

  return (
    <div
      role="group"
      aria-labelledby={`upload-label-${id}`}
      aria-required={required}
      className={cx("gh-field", "file-upload")}
    >
      <div id={`upload-label-${id}`} className={cx("gh-label", "label upload-label")}>
        {label}
        {required && <span aria-hidden>*</span>}
      </div>
      <div className={cx("gh-upload", "file-upload__wrapper")}>
        {attached ? (
          // The file input leaves the page here, so only this name shows what is attached.
          <div className={cx("gh-file", "file-upload__filename")}>
            <p>{attached.name}</p>
            <button type="button" aria-label="Remove file" onClick={() => onChange(null)}>
              <X size={16} aria-hidden />
            </button>
          </div>
        ) : busy ? (
          <div role="progressbar" aria-label={`Uploading ${label}`} className="gh-progress">
            Uploading…
          </div>
        ) : (
          <>
            <div className={cx("gh-upload__buttons", "button-container")}>
              <div className="gh-attach">
                <input
                  id={id}
                  type="file"
                  className="visually-hidden"
                  accept={TYPES.join(",")}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void upload(file);
                    event.target.value = "";
                  }}
                />
                <label htmlFor={id} className={cx("gh-button is-outline", "btn btn--pill")}>
                  Attach
                </label>
              </div>
              {["Dropbox", "Google Drive"].map((service) => (
                <button
                  key={service}
                  type="button"
                  className={cx("gh-button is-outline", "btn btn--pill")}
                  onClick={() => setMessage(`${service} isn’t connected on this test site.`)}
                >
                  {service}
                </button>
              ))}
              <button
                type="button"
                className={cx("gh-button is-outline", "btn btn--pill")}
                aria-expanded={typing}
                onClick={() => {
                  setTyping(!typing);
                  if (typing) onChange(null);
                }}
              >
                Enter manually
              </button>
            </div>
            {typing && (
              <textarea
                id={`${id}_text`}
                aria-label={`${label} text`}
                rows={6}
                value={value && "text" in value ? value.text : ""}
                onChange={(event) =>
                  onChange(event.target.value ? { text: event.target.value } : null)
                }
              />
            )}
          </>
        )}
        <p className={cx("gh-muted", "file-upload__filetypes")}>
          Accepted file types: pdf, doc, docx, txt, rtf
        </p>
      </div>
      {(message ?? error) && (
        <p id={`${id}-error`} role="alert" className={cx("gh-error", "helper-text--error")}>
          {message ?? error}
        </p>
      )}
    </div>
  );
}
