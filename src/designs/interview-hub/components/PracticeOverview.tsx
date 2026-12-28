import { ArrowRight, Code2, ListChecks, MessagesSquare, PenLine, Play } from "lucide-react";
import { countByStatus, practiceTypes, statusLabels, totalMarks, typeLabels } from "../hub-data";
import type { Assessment, AssessmentStatus, PracticeType } from "../hub.types";

const typeIcons = { mcq: ListChecks, written: PenLine, interview: MessagesSquare, coding: Code2 };

export function TypeIcon({ type, size = 18 }: { type: PracticeType; size?: number }) {
  const Icon = typeIcons[type];
  return <span className="ih-type-icon" data-type={type} aria-hidden="true"><Icon size={size} strokeWidth={1.8} /></span>;
}

export function ContinueCard({ assessment, onOpen, onStart }: { assessment?: Assessment; onOpen: (item: Assessment) => void; onStart: () => void }) {
  if (!assessment) return (
    <section className="ih-continue" data-design-id="ih-continue" data-design-name="First practice" data-design-tokens="--primary --text-inverse">
      <span className="ih-continue-label">Start here</span>
      <h2>Take your first practice</h2>
      <p>Ten quick questions on a skill from your profile. Your results show what to work on next.</p>
      <button type="button" className="ih-light-button" onClick={onStart}><Play size={15} aria-hidden="true" /> Start first practice</button>
    </section>
  );
  const left = assessment.questions - assessment.answered;
  return (
    <section className="ih-continue" data-design-id="ih-continue" data-design-name="Continue practice" data-design-tokens="--primary --text-inverse --accent-yellow">
      <span className="ih-continue-label">Continue where you left off</span>
      <h2>{assessment.title}</h2>
      <p>{typeLabels[assessment.type]} · {assessment.skill}</p>
      <div className="ih-continue-progress">
        <div className="ih-steps" aria-hidden="true">
          {Array.from({ length: assessment.questions }, (_, index) => <i key={index} data-done={index < assessment.answered} />)}
        </div>
        <span>{assessment.answered} of {assessment.questions} answered</span>
      </div>
      <button type="button" className="ih-light-button" onClick={() => onOpen(assessment)}><Play size={15} aria-hidden="true" /> Resume, {left} left</button>
    </section>
  );
}

export function PerformanceCard({ assessments, onFilter }: { assessments: Assessment[]; onFilter: (status: AssessmentStatus) => void }) {
  const total = totalMarks(assessments);
  return (
    <section className="ih-card ih-performance" aria-labelledby="ih-performance-title" data-design-id="ih-performance" data-design-name="Overall performance" data-design-tokens="--surface-card --success">
      <h2 id="ih-performance-title">Overall performance</h2>
      {total.maxMarks ? <>
        <div className="ih-score">
          <strong>{total.percent}<small>%</small></strong>
          <span><b>{total.marks}</b> of {total.maxMarks} marks</span>
        </div>
        <div className="ih-bar" aria-hidden="true"><i style={{ width: total.percent + "%" }} /></div>
      </> : <p className="ih-performance-empty">Your score and marks appear here after your first completed practice.</p>}
      <div className="ih-counts">
        {(["completed", "ongoing", "pending"] as const).map(status => (
          <button key={status} type="button" disabled={!assessments.length} data-status={status} onClick={() => onFilter(status)} data-design-id={`ih-count-${status}`}>
            <strong>{countByStatus(assessments, status)}</strong><span>{statusLabels[status]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function PracticeTypes({ assessments, onStart }: { assessments: Assessment[]; onStart: (label: string) => void }) {
  return (
    <section aria-labelledby="ih-types-title" data-design-id="ih-types" data-design-name="Practice types">
      <h2 id="ih-types-title" className="ih-section-title">Choose how to practise</h2>
      <div className="ih-types">
        {practiceTypes.map(type => {
          const results = assessments.filter(item => item.type === type.id && item.status === "completed");
          return (
            <button key={type.id} type="button" className="ih-type" data-type={type.id} onClick={() => onStart(type.label)} data-design-id={`ih-type-${type.id}`}>
              <span className="ih-type-head"><TypeIcon type={type.id} size={20} /><ArrowRight size={16} aria-hidden="true" /></span>
              <strong>{type.label}</strong>
              <span className="ih-type-description">{type.description}</span>
              <span className="ih-type-foot"><span>{type.detail}</span>{results.length > 0 && <b>Avg {totalMarks(results).percent}%</b>}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
