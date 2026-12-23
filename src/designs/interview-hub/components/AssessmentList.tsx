import { countByStatus, hubJobs, percentOf, statusLabels, typeLabels } from "../hub-data";
import type { Assessment, AssessmentStatus } from "../hub.types";
import { TypeIcon } from "./PracticeOverview";

export type AssessmentFilter = "all" | AssessmentStatus;
const filters: AssessmentFilter[] = ["all", "ongoing", "pending", "completed"];
const actions: Record<AssessmentStatus, string> = { ongoing: "Resume", pending: "Start", completed: "Review" };
const previewLimit = 6;

function Result({ item }: { item: Assessment }) {
  if (item.status === "completed") return <><b>{percentOf(item.marks ?? 0, item.maxMarks)}%</b><span>{item.marks} / {item.maxMarks} marks</span></>;
  if (item.status === "ongoing") return <><b>{item.answered} / {item.questions}</b><span>answered</span></>;
  return <><b>{item.questions} questions</b><span>{item.minutes} min</span></>;
}

export function AssessmentList({ assessments, filter, showAll, onFilter, onShowAll, onOpen }: {
  assessments: Assessment[];
  filter: AssessmentFilter;
  showAll: boolean;
  onFilter: (filter: AssessmentFilter) => void;
  onShowAll: () => void;
  onOpen: (item: Assessment) => void;
}) {
  const matching = filter === "all" ? assessments : assessments.filter(item => item.status === filter);
  const visible = showAll ? matching : matching.slice(0, previewLimit);

  return (
    <section id="ih-assessments" className="ih-card" aria-labelledby="ih-assessments-title" data-design-id="ih-assessments" data-design-name="My assessments" data-design-tokens="--surface-card --primary-300">
      <header className="ih-card-head">
        <div><h2 id="ih-assessments-title">My assessments</h2></div>
        {assessments.length > 0 && <div className="ih-filters" role="group" aria-label="Filter assessments">
          {filters.map(id => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)} data-design-id={`ih-filter-${id}`}>
              {id === "all" ? "All" : statusLabels[id]} <span>{id === "all" ? assessments.length : countByStatus(assessments, id)}</span>
            </button>
          ))}
        </div>}
      </header>
      {visible.length ? <ul className="ih-assessments">
        {visible.map(item => {
          const company = hubJobs.find(job => job.id === item.jobId)?.company;
          return (
            <li key={item.id}>
              <TypeIcon type={item.type} />
              <div className="ih-assessment-copy"><strong>{item.title}</strong><span>{[typeLabels[item.type], item.skill, company].filter(Boolean).join(" · ")}</span></div>
              <span className="ih-when">{item.when}</span>
              <span className="ih-status" data-status={item.status}>{statusLabels[item.status]}</span>
              <div className="ih-result"><Result item={item} /></div>
              <button type="button" className="ih-outline" aria-label={`${actions[item.status]} ${item.title}`} onClick={() => onOpen(item)}>{actions[item.status]}</button>
            </li>
          );
        })}
      </ul> : <p className="ih-empty">{assessments.length ? `You have no ${filter} assessments.` : "Practice you start, save or complete appears here."}</p>}
      {visible.length < matching.length && <button type="button" className="ih-show-all" onClick={onShowAll}>Show all {matching.length}</button>}
    </section>
  );
}
