import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { useTestSite } from "../shared/store";
import { useApplication } from "../shared/useApplication";
import { useQuickApply } from "../shared/useQuickApply";
import { loginPath, type WellfoundJob } from "./jobs";

/** The real site gives three to five minutes. One is enough to test with. */
const UNDO_FOR = 60_000;

/** Sending a job's application, wherever its form is shown. */
export function useWellfoundApply(job: WellfoundJob) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { settings, changeSettings } = useTestSite();
  const { appliedAt } = useApplication(job);
  const { status, apply } = useQuickApply(job, "Wellfound-style", { undoFor: UNDO_FOR });
  const [limited, setLimited] = useState(false);

  const signIn = () => navigate(loginPath(pathname + search));

  const send = () => {
    if (settings.session === "expires") {
      changeSettings({ session: "signed-out" });
      signIn();
    } else if (settings.account === "limit") setLimited(true);
    else apply();
  };

  const error = limited
    ? "Sorry, you’ve reached the maximum number of active applications."
    : status === "error"
      ? "Something went wrong and your application wasn’t sent. Please try again."
      : "";

  return {
    applied: Boolean(appliedAt),
    signedIn: settings.session !== "signed-out",
    sending: status === "applying",
    /** The site says so only right after sending. */
    showsSuccess: status === "sent" && Boolean(appliedAt),
    error,
    signIn,
    send,
  };
}

/** The job's application while it can still be undone, and how many seconds are left. */
export function useUndo(job: WellfoundJob) {
  const submission = useTestSite((state) =>
    state.submissions.find(({ jobId }) => jobId === job.id),
  );
  const undoSubmission = useTestSite((state) => state.undoSubmission);
  const [now, setNow] = useState(() => Date.now());
  const undoUntil = submission?.undoUntil ?? 0;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() > undoUntil) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [undoUntil]);

  return {
    secondsLeft: Math.max(0, Math.ceil((undoUntil - now) / 1000)),
    undo: () => submission && undoSubmission(submission),
  };
}
