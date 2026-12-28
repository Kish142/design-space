import { useSearchParams } from "react-router";

import { JobCard } from "./JobCard";
import { NAUKRI_JOBS } from "./jobs";
import { SiteFrame } from "./SiteFrame";

const PAGE_SIZE = 8;
const WORK_MODES = ["On-site", "Hybrid", "Remote"];

export function JobListPage() {
  const [params, setParams] = useSearchParams();
  const keywords = params.get("k") ?? "";
  const modes = params.getAll("wfhType");
  const page = Math.max(1, Number(params.get("page")) || 1);

  const results = NAUKRI_JOBS.filter(
    (job) =>
      (modes.length === 0 || modes.includes(job.workplace)) &&
      `${job.title} ${job.company} ${job.skills.join(" ")}`
        .toLowerCase()
        .includes(keywords.toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const first = (page - 1) * PAGE_SIZE;

  const toggleMode = (mode: string) => {
    const next = new URLSearchParams(params);
    next.delete("wfhType");
    next.delete("page");
    const selected = modes.includes(mode)
      ? modes.filter((item) => item !== mode)
      : [...modes, mode];
    for (const item of selected) next.append("wfhType", item);
    setParams(next);
  };

  const goTo = (target: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(target));
    setParams(next);
    window.scrollTo(0, 0);
  };

  const heading = keywords ? `${keywords} jobs` : "All jobs";
  return (
    <SiteFrame title={`${heading} | testjobs.in`}>
      <main className="nk-list-layout">
        <aside className="nk-box nk-filters" aria-label="Filters">
          <h2>All Filters</h2>
          <fieldset>
            <legend>Work mode</legend>
            {WORK_MODES.map((mode) => (
              <label key={mode}>
                <input
                  type="checkbox"
                  checked={modes.includes(mode)}
                  onChange={() => toggleMode(mode)}
                />
                {mode === "On-site" ? "Work from office" : mode}
              </label>
            ))}
          </fieldset>
        </aside>
        <section aria-label="Jobs">
          <h1 className="nk-list-title">
            {heading}{" "}
            <span className="nk-muted">
              {results.length > 0 &&
                `${first + 1} - ${Math.min(first + PAGE_SIZE, results.length)} of ${results.length}`}
            </span>
          </h1>
          {results.slice(first, first + PAGE_SIZE).map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
          {results.length === 0 && <p className="nk-box">No jobs match your search.</p>}
          {pageCount > 1 && (
            <nav className="nk-pages" aria-label="Pages">
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => goTo(number)}
                >
                  {number}
                </button>
              ))}
            </nav>
          )}
        </section>
      </main>
    </SiteFrame>
  );
}
