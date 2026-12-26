import { Link, useParams } from "react-router";

import { JobData } from "../shared/JobData";
import { useTestSite } from "../shared/store";
import { useMarkup } from "../shared/useMarkup";
import { PostingHeader, PostingNotFound, SiteFrame } from "./PostingFrame";
import { findPosting, postingPath } from "./postings";

export function PostingPage() {
  const { company: site, postingId } = useParams();
  const { cx, data } = useMarkup();
  const showData = useTestSite((state) => state.settings.markup === "classic");
  const posting = findPosting(site, postingId);
  if (!posting) return <PostingNotFound />;

  const applyLink = (
    <Link
      to={`${postingPath(posting)}/apply`}
      className={cx("lv-button", "postings-btn template-btn-submit")}
      {...data({ "data-qa": "show-page-apply" })}
    >
      Apply for this job
    </Link>
  );
  const lists = [
    ["What you’ll do", posting.responsibilities],
    ["What we’re looking for", posting.requirements],
  ] as const;

  return (
    <SiteFrame
      title={`${posting.company} - ${posting.title}`}
      site={posting.site}
      company={posting.company}
    >
      {showData && <JobData job={posting} />}
      <PostingHeader posting={posting}>{applyLink}</PostingHeader>
      <main className={cx("lv-content", "content")}>
        <div className={cx("", "section")} {...data({ "data-qa": "job-description" })}>
          <p>{posting.about}</p>
        </div>
        {lists.map(([heading, items]) => (
          <div key={heading} className={cx("", "section")}>
            <h3>{heading}</h3>
            <ul className={cx("", "posting-requirements")}>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
        <div
          className={cx("lv-last", "section last-section-apply")}
          {...data({ "data-qa": "btn-apply-bottom" })}
        >
          {applyLink}
        </div>
      </main>
    </SiteFrame>
  );
}
