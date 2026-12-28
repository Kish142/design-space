import { Search, UserRound } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Link, NavLink, useNavigate, useSearchParams } from "react-router";

import { useTestSite } from "../shared/store";
import "./naukri.css";

export function SiteFrame({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const signedOut = useTestSite((state) => state.settings.account === "signed-out");

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="nk-page">
      <header className="nk-header">
        <div>
          <Link to="/naukri/jobs" className="nk-logo">
            testjobs<b>.in</b>
          </Link>
          <nav aria-label="Primary">
            <NavLink to="/naukri/jobs">Jobs</NavLink>
            {!signedOut && (
              <>
                <NavLink to="/naukri/mnjuser/recommendedjobs">Recommended</NavLink>
                <NavLink to="/naukri/myapply/historypage">Applied</NavLink>
              </>
            )}
          </nav>
          <form
            key={params.get("k")}
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              const keywords = String(new FormData(event.currentTarget).get("k")).trim();
              navigate(`/naukri/jobs?${new URLSearchParams(keywords ? { k: keywords } : {})}`);
            }}
          >
            <input
              name="k"
              aria-label="Skills, designations or companies"
              placeholder="Skills, designations, companies"
              defaultValue={params.get("k") ?? ""}
            />
            <button type="submit" aria-label="Search">
              <Search size={16} aria-hidden />
            </button>
          </form>
          {signedOut ? (
            <span className="nk-muted">Signed out</span>
          ) : (
            <Link to="/naukri/mnjuser/profile" className="nk-avatar" aria-label="My profile">
              <UserRound size={20} aria-hidden />
            </Link>
          )}
        </div>
      </header>
      {children}
    </div>
  );
}

export function CompanyLogo({ company, color }: { company: string; color: string }) {
  return (
    <span className="nk-company-logo" aria-hidden style={{ background: color }}>
      {company[0]}
    </span>
  );
}
