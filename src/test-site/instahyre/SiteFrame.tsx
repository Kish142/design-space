import { useEffect, type ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";

import { useTestSite } from "../shared/store";
import "./instahyre.css";
import { LIST_PATH, loginPath } from "./jobs";

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");

  useEffect(() => {
    document.title = `${title} - testhire`;
  }, [title]);

  return (
    <div className="ih-page">
      <header className="ih-header">
        <Link to={LIST_PATH} className="ih-brand">
          testhire
        </Link>
        <nav aria-label="Account">
          {signedIn ? (
            <>
              <Link to={LIST_PATH}>Opportunities</Link>
              <Link to="/instahyre/candidate/activity">Activity</Link>
              <Link to="/instahyre/candidate/profile">Profile</Link>
            </>
          ) : (
            <Link to="/instahyre/login">Login</Link>
          )}
        </nav>
      </header>
      <main className="ih-content">{children}</main>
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
