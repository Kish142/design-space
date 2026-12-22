import { Plus } from "lucide-react";
import type { KeyboardEvent } from "react";
import type { Proficiency } from "../../../../../design-system/components/ProficiencyChip";

type Props = {
  value: string;
  level: Proficiency;
  onValueChange: (value: string) => void;
  onLevelChange: (level: Proficiency) => void;
  /** Called with one or more names (comma, semicolon or line separated) and the chosen level. */
  onAdd: () => void;
  suggestions: string[];
  onSuggest: (name: string) => void;
  message?: string;
};

/** One row to type a skill, pick its level and press Enter. Replaces the stacked two-field rows. */
export function SkillQuickAdd({ value, level, onValueChange, onLevelChange, onAdd, suggestions, onSuggest, message }: Props) {
  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") { event.preventDefault(); onAdd(); }
  }
  return <div className="pb-skill-quick" data-design-id="skill-quick-add">
    <div className="pb-skill-quick-row">
      <label className="pb-skill-quick-input">
        <span className="pb-skill-quick-label">Add a skill</span>
        <input className="rk-control" value={value} placeholder="Type a skill and press Enter, e.g. React" aria-describedby="pb-skill-quick-help" onChange={event => onValueChange(event.target.value)} onKeyDown={onKey} id="pb-skill-name-input" data-design-id="skill-name" />
      </label>
      <label className="pb-skill-quick-level">
        <span className="pb-skill-quick-label">Add to level</span>
        <select className="rk-control" value={level} onChange={event => onLevelChange(Number(event.target.value) as Proficiency)} aria-label="Proficiency for the skill being added" data-design-id="skill-proficiency">
          {[0, 1, 2, 3, 4, 5].map(index => <option key={index} value={index}>{index ? "Level " + index : "Not set"}</option>)}
        </select>
      </label>
      <button type="button" className="ob-form-next pb-skill-quick-add" onClick={onAdd}><Plus size={15} aria-hidden="true" /> Add</button>
    </div>
    <p id="pb-skill-quick-help" className={"pb-skill-quick-help" + (message ? " pb-skill-quick-error" : "")} role={message ? "alert" : undefined}>{message ?? "Paste several at once, separated by commas. They all go to the level you pick."}</p>
    {suggestions.length > 0 && <div className="pb-skill-suggest" aria-label="Suggested skills">
      <span>Suggested</span>
      {suggestions.map(name => <button key={name} type="button" className="pb-skill-suggest-chip" onClick={() => onSuggest(name)}><Plus size={12} aria-hidden="true" />{name}</button>)}
    </div>}
  </div>;
}
