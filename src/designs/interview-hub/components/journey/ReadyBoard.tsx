import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Round } from "../../journey.types";
import { areasFor, nextRound, whenText } from "../../journey-data";
import { areaLabels, areaLevelName, levelNames } from "../../prep-data";
import type { AreaId } from "../../prep.types";
import type { StudioJob } from "../../studio.types";
import { ProgressChart } from "../studio/ProgressChart";
import { inSentence, skillIcons } from "./skill-icons";
import "./explore.css";
import "./journey-pages.css";

/** Skills move from left to right as you practise. Choose a round to see which skills it needs. */
export function ReadyBoard({ job, rounds, onSkill }: { job: StudioJob; rounds: Round[]; onSkill: (skill: AreaId) => void }) {
  const areas = areasFor(job.id);
  const [roundId, setRoundId] = useState((nextRound(rounds) ?? rounds[0]).id);
  const round = rounds.find(item => item.id === roundId) ?? rounds[0];
  const needed = areas.filter(area => round.tests.includes(area.id));
  const weakest = (list: typeof areas) => [...list].sort((a, b) => a.level - b.level || a.answers - b.answers)[0];
  const [skill, setSkill] = useState<AreaId>((weakest(needed) ?? areas[0]).id);
  const area = areas.find(item => item.id === skill) ?? areas[0];
  const ready = needed.filter(item => item.level === 3).length;
  const checkedIn = rounds.filter(item => item.tests.includes(area.id));
  const Icon = skillIcons[area.id];

  function pickRound(next: Round) {
    setRoundId(next.id);
    const first = weakest(areas.filter(item => next.tests.includes(item.id)));
    if (first) setSkill(first.id);
  }

  return (
    <div className="exp rdy">
      <header className="stb-head"><h2>How ready are you?</h2><p>This shows your practice. It is not your chance of being hired.</p></header>
      <div className="rdy-top">
        <section className="rdy-round" aria-label="Choose a round" data-design-id="rdy-round" data-design-name="Round">
          <p><strong>{ready}<span> of {needed.length}</span></strong>skills ready</p>
          <ul>{rounds.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === round.id} onClick={() => pickRound(item)}><strong>{item.name || "Unnamed round"}</strong>{whenText(item)}</button></li>)}</ul>
        </section>
        <section className="rdy-board" aria-label="Your skills by level" data-design-id="rdy-board" data-design-name="Skills board">
          {levelNames.map((name, level) => <div key={name} data-level={level}>
            <h3><i aria-hidden="true">{[1, 2, 3].map(step => <em key={step} data-on={level >= step} />)}</i>{name}</h3>
            <ul>{areas.filter(item => item.level === level).map(item => { const SkillIcon = skillIcons[item.id]; const few = areaLevelName(item) === "Too few answers"; return <li key={item.id}><button type="button" data-needed={round.tests.includes(item.id)} aria-pressed={item.id === skill} onClick={() => setSkill(item.id)}><SkillIcon size={20} aria-hidden="true" /><strong>{areaLabels[item.id]}</strong><span>{item.answers === 0 ? "No answers yet" : `${item.answers} answers`}{few && ", too few to be sure"}</span></button></li>; })}</ul>
          </div>)}
          <p><i aria-hidden="true" /> Checked in {inSentence(round.name || "this round")}</p>
        </section>
      </div>
      <div className="rdy-bottom">
        <section className="rdy-skill" aria-labelledby="rdy-skill" data-design-id="rdy-skill" data-design-name="Chosen skill">
          <i aria-hidden="true"><Icon size={22} /></i>
          <h3 id="rdy-skill">{areaLabels[area.id]}</h3><p>{area.checks}</p>
          <h4>Checked in</h4>
          <ul>{checkedIn.map(item => <li key={item.id}>{item.name || "Unnamed round"}</li>)}{!checkedIn.length && <li>No round yet</li>}</ul>
          <button type="button" className="st-primary" onClick={() => onSkill(area.id)}>Practise this skill <ArrowRight size={15} aria-hidden="true" /></button>
        </section>
        <ProgressChart key={job.id} sessions={job.sessions} />
      </div>
    </div>
  );
}
