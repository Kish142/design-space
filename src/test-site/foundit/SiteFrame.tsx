import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";

import { useTestSite } from "../shared/store";
import "./foundit.css";

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="fi-page">
      <header className="fi-header">
        <Link to="/foundit/srp/results" className="fi-brand">
          findjobs
        </Link>
        <nav aria-label="Account">
          {signedIn ? (
            <>
              <Link to="/foundit/seeker/applied-jobs">Applied jobs</Link>
              <Link to="/foundit/seeker/profile">Profile</Link>
            </>
          ) : (
            <Link to="/foundit/rio/login">Login</Link>
          )}
        </nav>
      </header>
      {children}
    </div>
  );
}
