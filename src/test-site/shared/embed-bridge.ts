import { useEffect, useRef, useState, type RefObject } from "react";

import { loadFile, saveFile } from "./files";
import { useTestSite, type Submission, type TestSettings } from "./store";

/**
 * Embedded forms run on another origin, as they do on real company sites, so an extension
 * needs access to both. The two origins can't share storage and exchange messages instead.
 */

type FrameMessage =
  | { type: "test-site:ready" }
  | { type: "test-site:submission"; submission: Submission; files: { id: string; blob: Blob }[] };

type PageMessage = { type: "test-site:settings"; settings: TestSettings };

const isEmbedded = window.parent !== window;

/** Browsers point every address ending in .localhost at this computer. */
export function embedOrigin(): string {
  const { protocol, hostname, port, origin } = window.location;
  return hostname === "localhost"
    ? `${protocol}//embed.localhost${port ? `:${port}` : ""}`
    : origin;
}

/** For the page that holds the iframe. */
export function useEmbeddedForm(frameRef: RefObject<HTMLIFrameElement | null>) {
  const settings = useTestSite((state) => state.settings);
  const addSubmission = useTestSite((state) => state.addSubmission);
  const isReady = useRef(false);

  useEffect(() => {
    const sendSettings = () => {
      const message: PageMessage = { type: "test-site:settings", settings };
      frameRef.current?.contentWindow?.postMessage(message, embedOrigin());
    };
    const onMessage = (event: MessageEvent<FrameMessage>) => {
      const frame = frameRef.current?.contentWindow;
      if (!frame || event.source !== frame || event.origin !== embedOrigin()) return;
      if (event.data.type === "test-site:ready") {
        isReady.current = true;
        sendSettings();
      }
      if (event.data.type === "test-site:submission") {
        for (const { id, blob } of event.data.files) void saveFile(id, blob);
        addSubmission(event.data.submission);
      }
    };
    window.addEventListener("message", onMessage);
    // Passes on a changed setting. A frame that is still loading asks for the settings itself.
    if (isReady.current) sendSettings();
    return () => window.removeEventListener("message", onMessage);
  }, [settings, addSubmission, frameRef]);
}

const isTestSite = (origin: string) =>
  origin === window.location.origin || new URL(origin).hostname === "localhost";

let parentOrigin: string | null = null;

/** For the page inside the iframe. Returns whether the settings have arrived. */
export function useParentSettings(): boolean {
  const [ready, setReady] = useState(!isEmbedded);

  useEffect(() => {
    if (!isEmbedded) return;
    const onMessage = (event: MessageEvent<PageMessage>) => {
      if (event.source !== window.parent || !isTestSite(event.origin)) return;
      if (event.data.type !== "test-site:settings") return;
      parentOrigin = event.origin;
      if (parentOrigin !== window.location.origin) {
        useTestSite.getState().changeSettings(event.data.settings);
      }
      setReady(true);
    };
    window.addEventListener("message", onMessage);
    const message: FrameMessage = { type: "test-site:ready" };
    // Carries nothing private, and the parent's address isn't known yet.
    window.parent.postMessage(message, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return ready;
}

/** Records a submission here and, from an iframe on another origin, on the page around it. */
export async function recordSubmission(submission: Submission) {
  useTestSite.getState().addSubmission(submission);
  if (!parentOrigin || parentOrigin === window.location.origin) return;

  const ids = [submission.resumeId, submission.coverLetterId].filter((id) => id !== null);
  const files = await Promise.all(ids.map(async (id) => ({ id, blob: await loadFile(id) })));
  const message: FrameMessage = {
    type: "test-site:submission",
    submission,
    files: files.flatMap(({ id, blob }) => (blob ? [{ id, blob }] : [])),
  };
  window.parent.postMessage(message, parentOrigin);
}
