import { useState } from "react";
import { Play } from "lucide-react";
import type { JourneyView, Round } from "../../journey.types";
import { areasFor, nextRound } from "../../journey-data";
import { areaLabels, areaLevelName, levelNames } from "../../prep-data";
import type { AreaId } from "../../prep.types";

const practice: Record<AreaId, { label: string; view: JourneyView }> = {
  knowledge: { label: "Answer multiple choice questions", view: "mcq" },
  problem: { label: "Run a scenario", view: "scenario" },
  communication: { label: "Replay an answer", view: "replay" },
  experience: { label: "Write a story", view: "stories" },
  judgment: { label: "Run a scenario", view: "scenario" },
  role: { label: "Set up a mock interview", view: "room" },
};

export function Readiness({ jobId, rounds, onView }: { jobId: string; rounds: Round[]; onView: (view: JourneyView) => void }) {
  const areas = areasFor(jobId);
  const upcoming = nextRound(rounds);
  const [id, setId] = useState<AreaId>(() => [...areas].filter(area => upcoming?.tests.includes(area.id)).sort((a, b) => a.level - b.level)[0]?.id ?? areas[0].id);
  const area = areas.find(item => item.id === id) ?? areas[0];
  const testedBy = rounds.filter(round => round.tests.includes(area.id));
  return (
    <>
      <header className="ivj-pagehead"><div><h2>Readiness map</h2><p>Practice performance by skill. It is not your chance of being hired.</p></div></header>
      <div className="ivj-map">
        <section className="st-card" aria-label="Skills" data-design-id="ivj-map" data-design-name="Skills map">
          <div className="ivj-map-head" aria-hidden="true"><span />{levelNames.slice(1).map(name => <span key={name}>{name}</span>)}</div>
          <ul>{areas.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === id} onClick={() => setId(item.id)}>
            <span><strong>{areaLabels[item.id]}</strong>{upcoming?.tests.includes(item.id) && <em>In your next round</em>}<span className="ih-sr">{areaLevelName(item)}</span></span>
            <b data-level={item.level} aria-hidden="true"><i /><s /></b>
          </button></li>)}</ul>
        </section>
        <aside className="st-card" data-design-id="ivj-area" data-design-name="Selected skill">
          <h2>{areaLabels[area.id]}</h2><p>{area.checks}</p>
          <dl><div><dt>Level</dt><dd>{areaLevelName(area)}</dd></div><div><dt>Answers so far</dt><dd>{area.answers}</dd></div><div><dt>Tested in</dt><dd>{testedBy.map(round => round.name).join(", ") || "No round yet"}</dd></div></dl>
          <button type="button" className="st-primary" onClick={() => onView(practice[area.id].view)}><Play size={14} fill="currentColor" aria-hidden="true" /> {practice[area.id].label}</button>
        </aside>
      </div>
    </>
  );
}
