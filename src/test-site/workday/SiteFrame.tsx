import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";

import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { careersPath, WORKDAY_JOBS } from "./jobs";
import "./workday.css";

interface SiteFrameProps {
  title: string;
  tenant: string;
  children: ReactNode;
}

export function SiteFrame({ title, tenant, children }: SiteFrameProps) {
  const { data } = useMarkup();
  const signedIn = useTestSite((state) => state.settings.session !== "signed-out");
  const company = WORKDAY_JOBS.find((job) => job.tenant === tenant)?.company ?? "Careers";

  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="wd-page">
      <header className="wd-header" {...data({ "data-automation-id": "header" })}>
        <Link to={careersPath(tenant)} className="wd-brand">
          {company}
        </Link>
        <nav aria-label="Account">
          <Link to={careersPath(tenant)}>Search for Jobs</Link>
          <Link
            to={`${careersPath(tenant)}/userHome`}
            {...data({
              "data-automation-id": signedIn ? "navigationItem-Candidate Home" : "signInLink",
            })}
          >
            {signedIn ? "Candidate Home" : "Sign In"}
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}

export function PageNotFound({ tenant = "brightpathlabs" }: { tenant?: string }) {
  const { data } = useMarkup();
  return (
    <SiteFrame title="Careers" tenant={tenant}>
      <main className="wd-content">
        <h2 {...data({ "data-automation-id": "errorMessage" })}>
          The page you are looking for doesn’t exist.
        </h2>
        <Link to={careersPath(tenant)}>Search for Jobs</Link>
      </main>
    </SiteFrame>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  const { data } = useMarkup();
  return (
    <p className="wd-loading" role="status" {...data({ "data-automation-id": "loading" })}>
      {label}
    </p>
  );
}
