import { useEffect, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";

import { useTestSite } from "../shared/store";
import { LIST_PATH, loginPath } from "./jobs";
import "./wellfound.css";

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");

  useEffect(() => {
    document.title = `${title} | testfounders`;
  }, [title]);

  return (
    <div className="wf-page">
      <header className="wf-header">
        <Link to={LIST_PATH} className="wf-brand">
          testfounders:
        </Link>
        <nav aria-label="Account">
          {signedIn ? (
            <>
              <Link to={LIST_PATH}>Jobs</Link>
              <Link to="/wellfound/jobs/applications">Applied</Link>
              <Link to="/wellfound/profile/edit">Profile</Link>
            </>
          ) : (
            <Link to="/wellfound/login">Log In</Link>
          )}
        </nav>
      </header>
      <main className="wf-content">{children}</main>
    </div>
  );
}

/** For pages that send a signed-out visitor to the login page. */
export function AccountPage(props: { title: string; children: ReactNode }) {
  const { pathname, search } = useLocation();
  const signedOut = useTestSite((state) => state.settings.session === "signed-out");
  return signedOut ? (
    <Navigate to={loginPath(pathname + search)} replace />
  ) : (
    <SiteFrame {...props} />
  );
}
