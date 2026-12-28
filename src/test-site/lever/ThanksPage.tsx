import { Link, useParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import { PostingHeader, PostingNotFound, SiteFrame } from "./PostingFrame";
import { findPosting } from "./postings";

/** The real page says the same to anyone who opens its address, even without applying. */
export function ThanksPage() {
  const { company: site, postingId } = useParams();
  const { cx, data } = useMarkup();
  const posting = findPosting(site, postingId);
  if (!posting) return <PostingNotFound />;

  return (
    <SiteFrame
      title={`${posting.company} - ${posting.title}`}
      site={posting.site}
      company={posting.company}
    >
      <PostingHeader posting={posting} />
      <main className={cx("lv-content lv-thanks", "confirmation-message")}>
        <h3 {...data({ "data-qa": "msg-submit-success" })}>Application submitted!</h3>
        <Link to={`/lever/${posting.site}`} className="lv-button">
          Return to the main page
        </Link>
      </main>
    </SiteFrame>
  );
}
