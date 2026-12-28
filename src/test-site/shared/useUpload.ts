import { useState } from "react";

import { receiveFile } from "./upload";

export interface StoredFile {
  id: string;
  name: string;
}

interface UploadOptions {
  types: string[];
  maxMegabytes: number;
  onDone: (file: StoredFile & { size: number }) => void;
  onBusy?: (busy: boolean) => void;
}

/** Sends a chosen file and gives the text to show meanwhile, or why it failed. */
export function useUpload({ types, maxMegabytes, onDone, onBusy }: UploadOptions) {
  const [message, setMessage] = useState("");
  const upload = async (chosen: File) => {
    onBusy?.(true);
    const showUploading = window.setTimeout(() => setMessage("Uploading"), 0);
    try {
      const result = await receiveFile(chosen, types, maxMegabytes);
      window.clearTimeout(showUploading);
      setMessage(result.status === "failed" ? result.message : "");
      if (result.status === "done") {
        onDone({ id: result.id, name: result.name, size: result.size });
      }
    } catch {
      setMessage("Your file couldn’t be uploaded. Please try again.");
    }
    onBusy?.(false);
  };
  return { message, upload };
}
