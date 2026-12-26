import { useState } from "react";

import { RESUME_TYPES, receiveFile } from "../shared/upload";

export interface StoredFile {
  id: string;
  name: string;
}

export function useUpload(
  onDone: (file: StoredFile & { size: number }) => void,
  onBusy: (busy: boolean) => void,
) {
  const [message, setMessage] = useState("");
  const upload = async (chosen: File) => {
    onBusy(true);
    const showUploading = window.setTimeout(() => setMessage("Uploading"), 0);
    try {
      const result = await receiveFile(chosen, [...RESUME_TYPES, ".rtf", ".txt"], 5);
      window.clearTimeout(showUploading);
      setMessage(result.status === "failed" ? result.message : "");
      if (result.status === "done") {
        onDone({ id: result.id, name: result.name, size: result.size });
      }
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
    }
    onBusy(false);
  };
  return { message, upload };
}
