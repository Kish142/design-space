import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";

/** The real page asks for an email and password. This one has a single button and no fields. */
export function SignIn({ timedOut = false }: { timedOut?: boolean }) {
  const { data } = useMarkup();
  const changeSettings = useTestSite((state) => state.changeSettings);
  return (
    <section className="wd-choices" {...data({ "data-automation-id": "signInContent" })}>
      <h3>Sign In</h3>
      {timedOut && (
        <p className="wd-error" role="alert">
          Your session has timed out. Sign in again to continue.
        </p>
      )}
      <p>Every company has its own account. This practice site uses a made-up one.</p>
      <button
        type="button"
        className="wd-button"
        {...data({ "data-automation-id": "signInSubmitButton" })}
        onClick={() => changeSettings({ session: "signed-in" })}
      >
        Sign in as Test Candidate
      </button>
    </section>
  );
}
