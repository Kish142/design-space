import { useState } from "react";

import { receiveFile } from "../shared/upload";
import { useMarkup } from "../shared/useMarkup";

const TYPES = [".pdf", ".doc", ".docx", ".rtf", ".txt"];
const MAX_MEGABYTES = 5;

export interface UploadedFile {
  id: string;
  name: string;
}

interface FilesFieldProps {
  files: UploadedFile[];
  required: boolean;
  error?: string;
  onAdd: (file: UploadedFile) => void;
  onRemove: (id: string) => void;
  onBusy: (busy: boolean) => void;
}

/** One field for every document. A new file is added beside the old ones, and never replaces them. */
export function FilesField(props: FilesFieldProps) {
  const { files, required, error, onAdd, onRemove, onBusy } = props;
  const { data } = useMarkup();
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const upload = async (chosen: File[]) => {
    setMessage("");
    onBusy(true);
    const showUploading = window.setTimeout(() => setUploading(true), 0);
    for (const file of chosen) {
      try {
        const result = await receiveFile(file, TYPES, MAX_MEGABYTES);
        if (result.status === "ignored") window.clearTimeout(showUploading);
        if (result.status === "failed") setMessage(result.message);
        if (result.status === "done") onAdd({ id: result.id, name: result.name });
      } catch {
        setMessage("Your file couldn’t be uploaded. Please try again.");
      }
    }
    window.clearTimeout(showUploading);
    setUploading(false);
    onBusy(false);
  };

  return (
    <div className="wd-field" {...data({ "data-automation-id": "formField-attachments" })}>
      <h4>
        Resume/CV
        {required && (
          <abbr title="required" className="wd-required">
            *
          </abbr>
        )}
      </h4>
      <p id="wd-upload-help">Upload your resume and any other documents (5MB max)</p>
      <div className="wd-drop" {...data({ "data-automation-id": "file-upload-drop-zone" })}>
        <span aria-hidden>Drop files here or</span>
        <label className="wd-button is-outline">
          Select files
          <input
            type="file"
            multiple
            aria-describedby="wd-upload-help"
            accept={TYPES.join(",")}
            {...data({ "data-automation-id": "file-upload-input-ref" })}
            onChange={(event) => {
              const chosen = [...(event.target.files ?? [])];
              if (chosen.length > 0) void upload(chosen);
              event.target.value = "";
            }}
          />
        </label>
      </div>
      {uploading && <p role="status">Uploading</p>}
      <ul className="wd-files">
        {files.map((file) => (
          <li key={file.id} {...data({ "data-automation-id": "file-upload-item" })}>
            <span {...data({ "data-automation-id": "file-upload-item-name" })}>{file.name}</span>
            <span
              className="wd-muted"
              {...data({ "data-automation-id": "file-upload-successful" })}
            >
              Successfully Uploaded!
            </span>
            <button
              type="button"
              aria-label={`Delete ${file.name}`}
              {...data({ "data-automation-id": "delete-file" })}
              onClick={() => onRemove(file.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {(message || error) && (
        <p className="wd-error" role="alert" {...data({ "data-automation-id": "errorMessage" })}>
          Error: {message || error}
        </p>
      )}
    </div>
  );
}
