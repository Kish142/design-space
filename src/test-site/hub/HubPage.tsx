import { useEffect, useState } from "react";
import { Link, useHref, useSearchParams } from "react-router";

import { download, makeSamplePdf } from "../shared/files";
import { useTestSite } from "../shared/store";
import { CASE_SITES, findCaseSite, type CaseDetails } from "./cases";
import "./hub.css";

const KINDS = [
  ["board", "Job boards"],
  ["system", "Company application forms"],
] as const;

export function HubPage() {
  const [params] = useSearchParams();
  const site = findCaseSite(params.get("site")) ?? CASE_SITES[0];
  const received = useTestSite((state) => state.submissions.length);

  useEffect(() => {
    document.title = "ResKit test site";
  }, []);

  return (
    <div className="hub">
      <header className="hub-top">
        <div>
          <h1>ResKit test site</h1>
          <p>Practice job sites for the extension. Nothing you do here leaves this browser.</p>
        </div>
        <div className="hub-actions">
          <button
            type="button"
            className="hub-button"
            onClick={() =>
              download(
                makeSamplePdf("Sample resume for the ResKit test site"),
                "Test_Candidate_React-Developer_Brightpath-Labs.pdf",
              )
            }
          >
            Download sample resume
          </button>
          <Link to="/received" className="hub-button">
            Received applications ({received})
          </Link>
        </div>
      </header>
      <div className="hub-body">
        <nav className="hub-sites" aria-label="Job site">
          {KINDS.map(([kind, label]) => (
            <section key={kind}>
              <h2>{label}</h2>
              <ul>
                {CASE_SITES.filter((item) => item.kind === kind).map(({ id, name, cases }) => (
                  <li key={id}>
                    <Link to={`/?site=${id}`} aria-current={id === site.id ? "page" : undefined}>
                      {name.replace("-style", "")}
                      <span aria-label={`${cases.length} cases`}>{cases.length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <SiteCases key={site.id} site={site} />
      </div>
    </div>
  );
}

function SiteCases({ site }: { site: (typeof CASE_SITES)[number] }) {
  const [query, setQuery] = useState("");
  const jobsHref = useHref(site.jobsPath);
  const words = query.toLowerCase().split(/\s+/);
  const shown = site.cases.filter(({ title, steps, expected }) => {
    const text = `${title} ${steps} ${expected}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const groups = [...new Set(shown.map((testCase) => testCase.group))];

  return (
    <main>
      <div className="hub-site-header">
        <h2>{site.name} cases</h2>
        <a href={jobsHref} className="hub-button">
          Browse jobs
        </a>
        <input
          type="search"
          aria-label={`Search ${site.name} cases`}
          placeholder="Search cases"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {shown.length === 0 && (
        <p className="hub-empty">
          No {site.name} case matches “{query}”.
        </p>
      )}
      {groups.map((group) => {
        const cases = shown.filter((testCase) => testCase.group === group);
        return (
          <section key={group} className="hub-group">
            <div className="hub-columns">
              <h3>
                {group} <span>{cases.length}</span>
              </h3>
              <span aria-hidden>What to do</span>
              <span aria-hidden>Expected in ResKit</span>
            </div>
            <ul>
              {cases.map((testCase) => (
                <CaseRow key={testCase.id} testCase={testCase} />
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

function CaseRow({ testCase }: { testCase: CaseDetails }) {
  const { id, title, steps, expected, settings = {}, path } = testCase;
  const href = useHref(path);
  const startCase = useTestSite((state) => state.startCase);
  const isLast = useTestSite((state) => state.activeCaseId === id);
  const prepare = () => startCase(id, settings);

  return (
    <li className={isLast ? "is-last" : undefined}>
      <div>
        <h4>{title}</h4>
        {isLast && <span className="hub-last">Last opened</span>}
      </div>
      <p>{steps}</p>
      <p>
        <b>Expected: </b>
        {expected}
      </p>
      {/* A real link, so the case opens in a freshly loaded page, and in a new tab if asked to. */}
      <a
        href={href}
        className="hub-button is-primary"
        aria-label={`Open case: ${title}`}
        onClick={prepare}
        onAuxClick={prepare}
      >
        Open
      </a>
    </li>
  );
}
