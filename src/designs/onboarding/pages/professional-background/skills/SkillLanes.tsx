import { useState } from "react";
import type { DragEvent } from "react";
import { Plus } from "lucide-react";
import { SkillChip } from "../../../../../design-system/components/SkillChip";
import type { Proficiency } from "../../../../../design-system/components/ProficiencyChip";
import { levelMeanings } from "../../../../../design-system/components/proficiency-levels";
import type { Skill } from "./fixtures";

const order = [5, 4, 3, 2, 1, 0] as const;

type Props = {
  skills: Skill[];
  onLevelChange: (id: string, level: Proficiency) => void;
  onRemove: (id: string) => void;
  /** Sets the level for the next skill typed and moves focus to the input. */
  onAddToLevel: (level: Proficiency) => void;
};

/** The skills being added, grouped in one lane per level. Drag a chip to another lane, or click it for the level menu. */
export function SkillLanes({ skills, onLevelChange, onRemove, onAddToLevel }: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const end = () => { setDragId(null); setOver(null); };
  function drop(event: DragEvent, level: Proficiency) {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain") || dragId;
    if (id) onLevelChange(id, level);
    end();
  }
  return <div className="pb-skill-lanes" data-skill-chip-bounds aria-label="Skills by level" data-design-id="skill-lanes">
    {order.map(level => {
      const inLane = skills.filter(s => s.level === level);
      const target = dragId !== null && over === level;
      return <section key={level} className={"pb-skill-lane rk-proficiency-" + level + (target ? " pb-skill-lane-target" : "")} aria-label={level ? "Level " + level : "Not set"}
        onDragOver={event => { if (dragId) { event.preventDefault(); setOver(level); } }} onDrop={event => drop(event, level as Proficiency)}>
        <div className="pb-skill-lane-head">
          <span className="pb-skill-meter" aria-hidden="true">{[1, 2, 3, 4, 5].map(n => <i key={n} className={n <= level ? "on" : ""} />)}</span>
          <b>{level ? "Level " + level : "Not set"}</b>
          <small>{level ? levelMeanings[level as 1 | 2 | 3 | 4 | 5] : "Skills without a level"}</small>
        </div>
        <div className="pb-skill-lane-chips">
          {inLane.map(s => <SkillChip key={s.id} variant="lane" name={s.name} level={s.level} dragging={dragId === s.id} onLevelChange={next => onLevelChange(s.id, next)} onRemove={() => onRemove(s.id)}
            onDragStart={event => { event.dataTransfer.setData("text/plain", s.id); event.dataTransfer.effectAllowed = "move"; setDragId(s.id); }} onDragEnd={end} />)}
          {target ? <span className="pb-skill-drop">Drop here to set {level ? "Level " + level : "Not set"}</span>
            : <button type="button" className="pb-skill-lane-add" onClick={() => onAddToLevel(level as Proficiency)} aria-label={"Add a skill to " + (level ? "Level " + level : "Not set")}><Plus size={13} aria-hidden="true" />Add</button>}
        </div>
      </section>;
    })}
  </div>;
}
