import { Link, useParams } from "react-router";

import { useMarkup } from "../shared/useMarkup";
import { PostingNotFound, SiteFrame } from "./PostingFrame";
import { postingPath, POSTINGS } from "./postings";

export function PostingsPage() {
  const { company: site } = useParams();
  const { cx } = useMarkup();
  const postings = POSTINGS.filter((posting) => posting.site === site);
  if (!site || postings.length === 0) return <PostingNotFound />;

  const { company } = postings[0];
  const teams = [...new Set(postings.map((posting) => posting.team))];
  return (
    <SiteFrame title={company} site={site} company={company}>
      <main className="lv-content">
        <h1>Open jobs</h1>
        {teams.map((team) => (
          <section key={team} className={cx("lv-group", "postings-group")}>
            <h3>{team}</h3>
            {postings
              .filter((posting) => posting.team === team)
              .map((posting) => (
                <div key={posting.id} className={cx("lv-posting", "posting")}>
                  <Link to={postingPath(posting)} className={cx("", "posting-title")}>
                    <h5>{posting.title}</h5>
                    <span className="lv-muted">
                      {posting.location} · {posting.commitment}
                    </span>
                  </Link>
                  <Link
                    to={postingPath(posting)}
                    className="lv-button is-outline"
                    aria-hidden
                    tabIndex={-1}
                  >
                    Apply
                  </Link>
                </div>
              ))}
          </section>
        ))}
      </main>
    </SiteFrame>
  );
}
