import { useNavigate, useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import { LIST_PATH } from "./jobs";
import { SiteFrame } from "./SiteFrame";

/** The real page asks for an email and password. This one has a single button and no fields. */
export function InstahyreLoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const changeSettings = useTestSite((state) => state.changeSettings);
  const next = params.get("next") ?? "";

  return (
    <SiteFrame title="Login">
      <h1>Login to continue</h1>
      <p>This practice site uses a made-up account.</p>
      <button
        type="button"
        className="ih-button"
        onClick={() => {
          changeSettings({ session: "signed-in" });
          navigate(next.startsWith("/instahyre/") ? next : LIST_PATH, { replace: true });
        }}
      >
        Login as Test Candidate
      </button>
    </SiteFrame>
  );
}
