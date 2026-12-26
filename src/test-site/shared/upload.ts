import { saveFile } from "./files";
import { useTestSite } from "./store";

const MB = 1024 * 1024;

export const RESUME_TYPES = [".pdf", ".doc", ".docx"];

export type UploadResult =
  | { status: "done"; id: string; name: string; size: number }
  | { status: "failed"; message: string }
  /** The site gives no sign that it received the file. */
  | { status: "ignored" };

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Checks and stores a file the way the current upload setting says the site should. */
export async function receiveFile(
  file: File,
  types = RESUME_TYPES,
  maxMegabytes = 2,
): Promise<UploadResult> {
  const { upload } = useTestSite.getState().settings;
  if (upload === "ignored") return { status: "ignored" };

  if (!types.some((type) => file.name.toLowerCase().endsWith(type))) {
    return {
      status: "failed",
      message: `Please upload one of these file types: ${types.join(", ")}`,
    };
  }
  if (file.size > maxMegabytes * MB) {
    return {
      status: "failed",
      message: `The file is larger than ${maxMegabytes} MB. Please choose a smaller one.`,
    };
  }

  await wait(upload === "slow" ? 6000 : 500);
  if (upload === "fails") {
    return { status: "failed", message: "Your file couldn’t be uploaded. Please try again." };
  }

  const id = crypto.randomUUID();
  await saveFile(id, file);
  return { status: "done", id, name: file.name, size: file.size };
}
