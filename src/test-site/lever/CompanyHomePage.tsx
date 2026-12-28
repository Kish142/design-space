import { useEffect } from "react";
import { Link, useParams } from "react-router";

import "./lever.css";
import { POSTINGS } from "./postings";

/** Where some companies send people after applying. It says nothing about the application. */
export function CompanyHomePage() {
  const { company: site } = useParams();
  const company = POSTINGS.find((posting) => posting.site === site)?.company ?? "Company";

  useEffect(() => {
    document.title = company;
  }, [company]);

  return (
    <div className="lv-page">
      <main className="lv-content lv-home">
        <h1>{company}</h1>
        <p>Scheduling software that clinics enjoy using.</p>
        <Link to={`/lever/${site}`}>Open jobs</Link>
      </main>
    </div>
  );
}
