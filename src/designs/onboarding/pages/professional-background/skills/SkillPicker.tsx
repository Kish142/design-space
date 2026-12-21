import { useEffect, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { normalize } from "./fixtures";
import { useSavedSkills } from "./skill-store";
import "./skills.css";

type Props = {
  /** Skills already on the role, project or certificate: shown as "Added" and not selectable. */
  existing: string[];
  /** What the user typed in the field; filters the menu. */
  query: string;
  onAdd: (names: string[]) => void;
  onAddNew: (name: string) => void;
  /** Where suggestions come from. Defaults to the Skills list; Resume Studio passes its profile reference. */
  source?: { id: string; name: string; skills: { id: string; name: string; level: 0 | 1 | 2 | 3 | 4 | 5 }[] }[];
};

/**
 * Floating suggestion menu under the tech stack field. Filter pills with counts, one "Select all" for the
 * current filter, rows with a checkbox and level pill, and a footer that adds the selection.
 */
export function SkillPicker({ existing, query, onAdd, onAddNew, source }: Props) {
  const saved = useSavedSkills();
  const categories = source ?? saved;
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const taken = useMemo(() => new Set(existing.map(normalize)), [existing]);
  const all = useMemo(() => categories.flatMap(c => c.skills.map(s => ({ ...s, categoryId: c.id }))), [categories]);
  const visible = all
    .filter(s => (filter === "all" || s.categoryId === filter) && normalize(s.name).includes(normalize(query)))
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));
  const pickable = visible.filter(s => !taken.has(normalize(s.name))).map(s => s.name);
  const allPicked = pickable.length > 0 && pickable.every(name => selected.includes(name));
  const someSelected = pickable.some(name => selected.includes(name));
  const selectAllBox = useRef<HTMLInputElement>(null);
  useEffect(() => { if (selectAllBox.current) selectAllBox.current.indeterminate = someSelected && !allPicked; }, [someSelected, allPicked]);
  const toggle = (name: string) => setSelected(current => current.includes(name) ? current.filter(n => n !== name) : [...current, name]);
  const toggleAll = () => setSelected(current => allPicked ? current.filter(name => !pickable.includes(name)) : [...current, ...pickable.filter(name => !current.includes(name))]);
  const typed = query.trim();
  const canAddNew = typed.length > 0 && !all.some(s => normalize(s.name) === normalize(typed)) && !taken.has(normalize(typed));

  return <div className="pb-suggest" role="dialog" aria-label="Add from your skills" data-design-id="skill-suggest-menu">
    <div className="pb-suggest-pills" role="group" aria-label="Filter by category">
      <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All <small>{all.length}</small></button>
      {categories.map(c => <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>{c.name} <small>{c.skills.length}</small></button>)}
    </div>
    <label className={"pb-suggest-selectall" + (pickable.length === 0 ? " pb-suggest-selectall-off" : "")}>
      <input ref={selectAllBox} type="checkbox" checked={allPicked} disabled={pickable.length === 0} onChange={toggleAll} />
      <span>Select all{filter === "all" ? "" : " in " + (categories.find(c => c.id === filter)?.name ?? "")}</span>
      <small>{pickable.length} available</small>
    </label>
    <ul className="pb-suggest-list">
      {visible.map(s => {
        const on = taken.has(normalize(s.name));
        const checked = selected.includes(s.name);
        return <li key={s.id}><label className={"pb-suggest-row" + (checked ? " pb-suggest-row-on" : "") + (on ? " pb-suggest-row-taken" : "")}>
          <input type="checkbox" checked={on || checked} disabled={on} onChange={() => toggle(s.name)} />
          <span className="pb-suggest-name">{s.name}</span>
          {on ? <span className="pb-suggest-added">Added</span> : <span className={"pb-suggest-pill rk-proficiency-" + s.level}>{s.level ? "Lvl " + s.level : "No level"}</span>}
        </label></li>;
      })}
      {visible.length === 0 && !canAddNew && <li className="pb-suggest-empty">No skills match.</li>}
      {canAddNew && <li><button type="button" className="pb-suggest-new" onClick={() => onAddNew(typed)}><Plus size={14} aria-hidden="true" />Add “{typed}” as a new skill</button></li>}
    </ul>
    <div className="pb-suggest-foot"><span>{selected.length} selected</span>
      <button type="button" disabled={selected.length === 0} onClick={() => onAdd(selected)}>{selected.length ? "Add " + selected.length : "Add"}</button>
    </div>
  </div>;
}
