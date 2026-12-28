import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import "./lever.css";
import type { Posting } from "./postings";

export function SiteFrame({
  title,
  site,
  company,
  children,
}: {
  title: string;
  site: string;
  company: string;
  children: ReactNode;
}) {
  const { cx } = useMarkup();
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <div className="lv-page">
      <header className={cx("lv-header", "main-header")}>
        <Link to={`/lever/${site}`} className={cx("", "main-header-logo")}>
          {company}
        </Link>
      </header>
      {children}
    </div>
  );
}

/** The title block that the posting, form and thank-you pages share. */
export function PostingHeader({ posting, children }: { posting: Posting; children?: ReactNode }) {
  const { cx } = useMarkup();
  return (
    <div className={cx("lv-posting-header", "section posting-header")}>
      <div className={cx("", "posting-headline")}>
        <h2>{posting.title}</h2>
        <div className={cx("lv-categories", "posting-categories")}>
          <div className={cx("", "sort-by-time posting-category location")}>{posting.location}</div>
          <div className={cx("", "sort-by-team posting-category department")}>{posting.team}</div>
          <div className={cx("", "sort-by-commitment posting-category commitment")}>
            {posting.commitment}
          </div>
          <div className={cx("", "posting-category workplaceTypes")}>{posting.workplace}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

export function PostingNotFound() {
  return (
    <SiteFrame title="Not found – 404 error" site="brightpathlabs" company="Test postings">
      <main className="lv-content">
        <h2>Sorry, we couldn’t find anything here</h2>
        <p>The job posting you’re looking for might have closed, or it has been removed.</p>
      </main>
    </SiteFrame>
  );
}
