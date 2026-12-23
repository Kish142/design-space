import { countByStatus, levelLabels, statusLabels, totalMarks } from "../../hub-data";
import type { Assessment, AssessmentStatus, SkillSummary } from "../../hub.types";

export function ProgressSummary({ assessments, onOpen }: { assessments: Assessment[]; onOpen: (title: string) => void }) {
  const total = totalMarks(assessments);
  return (
    <section className="ihf-progress" aria-labelledby="ihf-progress-title" data-design-id="ihf-progress" data-design-name="Your progress">
      <div className="ihf-progress-score"><div><h2 id="ihf-progress-title">Your progress</h2><p>{total.marks} of {total.maxMarks} marks</p></div><strong>{total.percent}<small>%</small></strong></div>
      <div className="ihf-meter" aria-hidden="true"><i style={{ width: total.percent + "%" }} /></div>
      <div className="ihf-counts">
        {(["completed", "ongoing", "pending"] as AssessmentStatus[]).map(status => (
          <button key={status} type="button" data-status={status} onClick={() => onOpen(`${statusLabels[status]} assessments`)}><strong>{countByStatus(assessments, status)}</strong>{statusLabels[status]}</button>
        ))}
      </div>
    </section>
  );
}

export function SkillTiles({ skills, onOpen }: { skills: SkillSummary[]; onOpen: (title: string) => void }) {
  return (
    <section className="ihf-skills" aria-labelledby="ihf-skills-title" data-design-id="ihf-skills" data-design-name="Your skills">
      <header><h2 id="ihf-skills-title">Your skills</h2><button type="button" className="ih-text-link" onClick={() => onOpen("All skills")}>See all skills</button></header>
      <ul>
        {skills.slice(0, 4).map(skill => (
          <li key={skill.name}>
            <button type="button" data-level={skill.level} onClick={() => onOpen(`${skill.name} practice`)}>
              <span><strong>{skill.name}</strong><b>{skill.percent}%</b></span>
              <span className="ihf-meter" aria-hidden="true"><i style={{ width: skill.percent + "%" }} /></span>
              <span><em>{levelLabels[skill.level]}</em><span>{skill.marks} / {skill.maxMarks} marks</span></span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
