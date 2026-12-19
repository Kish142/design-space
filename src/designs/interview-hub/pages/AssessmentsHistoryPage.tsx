import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, CalendarDays, Clock3, ListChecks, Search, Trophy, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { EmptyState } from "../../../design-system/components/EmptyState";
import { HubHeader, HubNav } from "../components/HubParts";
import { kindLabels, scoreTone } from "../prep-data";
import type { PracticeKind } from "../prep-data";
import { assessmentHistory, hubPath } from "../practice-data";
import "./interview-hub.css";
import "./practice.css";

export function AssessmentsHistoryPage() {
  const [query, setQuery] = useState("");
  const [job, setJob] = useState("");
  const [kind, setKind] = useState<"" | PracticeKind>("");
  const jobs = [...new Set(assessmentHistory.map(h => h.job))];
  const rows = assessmentHistory.filter(h => (!job || h.job === job) && (!kind || h.kind === kind) && (!query || (h.title + " " + h.skills.join(" ")).toLowerCase().includes(query.toLowerCase())));
  const avg = Math.round(assessmentHistory.reduce((s, h) => s + h.score, 0) / assessmentHistory.length);
  const best = [...assessmentHistory].sort((a, b) => b.score - a.score)[0];
  const clear = () => { setQuery(""); setJob(""); setKind(""); };

  return <ApplicationLayout activeItem="interview-hub">
    <div className="ih-page" data-design-id="ih-assessments" data-design-name="Assessment history">
      <HubHeader />
      <HubNav active="assessments" />
      <div className="ih-stats">
        {[
          { label: "Assessments taken", value: String(assessmentHistory.length), note: "Last 30 days", Icon: ListChecks, tone: "green" },
          { label: "Average score", value: avg + "%", note: "Across all jobs", Icon: Trophy, tone: "blue" },
          { label: "Practice time", value: assessmentHistory.reduce((s, h) => s + h.minutes, 0) + " min", note: "About 3 hours", Icon: Clock3, tone: "violet" },
          { label: "Best result", value: best.score + "%", note: best.title, Icon: CalendarDays, tone: "rose" },
        ].map(({ label, value, note, Icon, tone }) => <div className="ih-stat" key={label} data-tone={tone}><span className="ih-stat-icon"><Icon size={17} /></span><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>)}
      </div>

      <section className="ih-card" aria-labelledby="hs-title">
        <header className="ih-card-head"><div><h2 id="hs-title">All assessments <span className="hs-count">{rows.length}</span></h2></div></header>
        <div className="hs-toolbar">
          <label className="hs-search"><Search size={16} aria-hidden="true" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by topic or skill" aria-label="Search assessments" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={14} /></button>}</label>
          <select className="hs-select" value={job} onChange={e => setJob(e.target.value)} aria-label="Filter by job"><option value="">All jobs</option>{jobs.map(j => <option key={j}>{j}</option>)}</select>
          <select className="hs-select" value={kind} onChange={e => setKind(e.target.value as "" | PracticeKind)} aria-label="Filter by format"><option value="">All formats</option>{(Object.keys(kindLabels) as PracticeKind[]).map(k => <option key={k} value={k}>{kindLabels[k]}</option>)}</select>
        </div>
        {rows.length ? <div className="hs-table-wrap"><table className="hs-table">
          <thead><tr><th scope="col">Assessment</th><th scope="col">Job</th><th scope="col">Format</th><th scope="col">Date</th><th scope="col">Time</th><th scope="col">Score</th><th scope="col"><span className="ih-sr">Actions</span></th></tr></thead>
          <tbody>{rows.map(h => <tr key={h.id}>
            <td><div className="hs-title-cell"><strong>{h.title}</strong><small>{h.questions} questions · {h.skills.join(", ")}</small></div></td>
            <td>{h.job}</td>
            <td><span className="hs-format" data-kind={h.kind}>{kindLabels[h.kind]}</span></td>
            <td>{h.date}</td>
            <td>{h.minutes} min</td>
            <td><div className="hs-score"><div className="ih-bar" data-tone={scoreTone(h.score)} aria-hidden="true"><i style={{ width: h.score + "%" }} /></div><span className="ih-score-chip" data-tone={scoreTone(h.score)}>{h.score}%</span></div></td>
            <td><Link to={hubPath("results")} className="ih-outline ih-compact">Review <ArrowRight size={14} /></Link></td>
          </tr>)}</tbody>
        </table></div> : <EmptyState title="No matching assessments" description="Try a different search or clear the filters."><button type="button" className="ih-outline" onClick={clear}>Clear filters</button></EmptyState>}
      </section>
    </div>
  </ApplicationLayout>;
}
