import { Link } from "react-router";

import { useTestSite } from "../shared/store";

export function SiteHeader() {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  return (
    <header className="in-header">
      <Link to="/indeed/jobs" className="in-brand">
        testjobs
      </Link>
      <span className="in-muted">{signedIn ? "test.candidate@example.com" : "Signed out"}</span>
    </header>
  );
}
