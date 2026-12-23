import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { levelLabels } from "../hub-data";
import type { SkillSummary } from "../hub.types";

function Change({ value }: { value?: number }) {
  if (value === undefined) return <span className="ih-change">First result</span>;
  if (value === 0) return <span className="ih-change">No change</span>;
  const Icon = value > 0 ? ArrowUpRight : ArrowDownRight;
  return <span className="ih-change" data-direction={value > 0 ? "up" : "down"}><Icon size={14} aria-hidden="true" />{value > 0 ? "Up" : "Down"} {Math.abs(value)} pts</span>;
}

export function SkillAnalysis({ skills, onStart }: { skills: SkillSummary[]; onStart: (label: string) => void }) {
  return (
    <section className="ih-card" aria-labelledby="ih-skills-title" data-design-id="ih-skills" data-design-name="Skill analysis" data-design-tokens="--surface-card --success --warning --error">
      <header className="ih-card-head"><div><h2 id="ih-skills-title">Skill analysis</h2><p>Marks from completed practice, with the skills that need the most work first</p></div></header>
      {skills.length ? <div className="ih-table-wrap"><table className="ih-table">
        <thead><tr><th scope="col">Skill</th><th scope="col">Score</th><th scope="col">Marks</th><th scope="col">Questions</th><th scope="col">Progress</th><th scope="col">Level</th><th scope="col"><span className="ih-sr">Action</span></th></tr></thead>
        <tbody>{skills.map(skill => (
          <tr key={skill.name} data-level={skill.level}>
            <th scope="row">{skill.name}</th>
            <td><span className="ih-skill-score"><span className="ih-bar" aria-hidden="true"><i style={{ width: skill.percent + "%" }} /></span><b>{skill.percent}%</b></span></td>
            <td>{skill.marks} / {skill.maxMarks}</td>
            <td>{skill.questions}</td>
            <td><Change value={skill.change} /></td>
            <td><span className="ih-level">{levelLabels[skill.level]}</span></td>
            <td><button type="button" className="ih-text-link" aria-label={`Practise ${skill.name}`} onClick={() => onStart(`${skill.name} practice`)}>Practise</button></td>
          </tr>
        ))}</tbody>
      </table></div> : <p className="ih-empty">Complete a practice to see your marks and level for each skill.</p>}
    </section>
  );
}
