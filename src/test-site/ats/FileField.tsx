import { useMarkup } from "../shared/useMarkup";
import { useUpload, type StoredFile } from "../shared/useUpload";
import { RESUME_TYPES } from "../shared/upload";

interface FileFieldProps {
  /** The ID and name the real form gives the upload field. */
  hookId: string;
  label: string;
  types?: string[];
  error?: string;
  onDone: (file: StoredFile) => void;
  onBusy?: (busy: boolean) => void;
}

/** Only uploads. The page shows which file it holds. */
export function FileField(props: FileFieldProps) {
  const { hookId, label, types = RESUME_TYPES, error, onDone, onBusy } = props;
  const { data } = useMarkup();
  const { message, upload } = useUpload({ types, maxMegabytes: 5, onDone, onBusy });
  const uploading = message === "Uploading";

  return (
    <div className="at-field">
      <label>
        {label}
        <input
          type="file"
          accept={types.join(",")}
          {...data({ id: hookId, name: hookId })}
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void upload(chosen);
            event.target.value = "";
          }}
        />
      </label>
      {(message || error) && (
        <p className={uploading ? "" : "at-error"} role={uploading ? "status" : "alert"}>
          {message || error}
        </p>
      )}
    </div>
  );
}
