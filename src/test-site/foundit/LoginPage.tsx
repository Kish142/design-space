import { useNavigate, useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import { SiteFrame } from "./SiteFrame";

/** The real page asks for an email and password. This one has a single button and no fields. */
export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const changeSettings = useTestSite((state) => state.changeSettings);
  const back = params.get("return_url") ?? "";

  return (
    <SiteFrame title="Login">
      <main className="fi-narrow">
        <section className="fi-box">
          <h1>Login to continue</h1>
          <p>This practice site uses a made-up account.</p>
          <button
            type="button"
            className="fi-button"
            onClick={() => {
              changeSettings({ session: "signed-in" });
              navigate(back.startsWith("/foundit/") ? back : "/foundit/srp/results", {
                replace: true,
              });
            }}
          >
            Login as Test Candidate
          </button>
        </section>
      </main>
    </SiteFrame>
  );
}
