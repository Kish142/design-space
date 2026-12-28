import type { ApplyStatus } from "../shared/useQuickApply";

/** What the form says after sending failed, or when answers are missing. */
export function SendErrors({ status, errors }: { status: ApplyStatus; errors: object }) {
  const missing = Object.values(errors).filter(Boolean).length;
  if (status !== "error" && missing === 0) return null;
  return (
    <p className="at-notice is-error" role="alert">
      {missing > 0
        ? `Please correct ${missing} ${missing === 1 ? "field" : "fields"} to continue.`
        : "Something went wrong and your application wasn’t sent. Please try again."}
    </p>
  );
}
