import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, X } from "lucide-react";
import { normalize } from "./fixtures";
import { useSavedSkills } from "./skill-store";

type Props = {
  /** Skills already on the role, project or certificate: shown as "On this role" and not selectable. */
  existing: string[];
  onAdd: (names: string[]) => void;
  onCancel: () => void;
  noun?: string;
};

/**
 * Pick skills from the Skills list to add to a role, project or certificate. Categories on the left,
 * skills on the right (highest level first), a tray of the chosen skills above the footer.
 * Rendered in a portal and without a <form>, because it opens from inside an entry form.
 */
export function SkillPicker({ existing, onAdd, onCancel, noun = "role" }: Props) {
  const categories = useSavedSkills();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [selected, setSelected] = useState<string[]>([]);
  useEffect(() => { const dialog = ref.current; if (!dialog) return; dialog.showModal(); return () => dialog.close(); }, []);

  const taken = useMemo(() => new Set(existing.map(normalize)), [existing]);
  const all = useMemo(() => categories.flatMap(c => c.skills.map(s => ({ ...s, categoryId: c.id, categoryName: c.name }))), [categories]);
  const visible = all
    .filter(s => (category === "all" || s.categoryId === category) && normalize(s.name).includes(normalize(query)))
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));
  const pickable = visible.filter(s => !taken.has(normalize(s.name))).map(s => s.name);
  const allPicked = pickable.length > 0 && pickable.every(name => selected.includes(name));
  const scope = category === "all" ? "all" : "in " + (categories.find(c => c.id === category)?.name ?? "category");
  const toggleAll = () => setSelected(current => allPicked ? current.filter(name => !pickable.includes(name)) : [...current, ...pickable.filter(name => !current.includes(name))]);
  const toggle = (name: string) => setSelected(current => current.includes(name) ? current.filter(n => n !== name) : [...current, name]);

  return createPortal(<dialog ref={ref} className="rk-form-dialog pb-pick" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onCancel(); }} data-design-id="skill-picker">
    <div className="rk-dialog-form">
      <header className="rk-form-dialog-header" data-has-description="true">
        <div><h2 id={titleId}>Add from your skills</h2><p>Choose skills from your profile to add to this {noun}.</p></div>
        <button type="button" className="rk-form-dialog-close" aria-label="Close dialog" onClick={onCancel}><X size={18} /></button>
      </header>
      <div className="rk-form-dialog-body pb-pick-body">
        <div className="pb-pick-panes">
          <nav className="pb-pick-cats" aria-label="Skill categories">
            <button type="button" aria-pressed={category === "all"} onClick={() => setCategory("all")}><span>All skills</span><small>{all.length}</small></button>
            {categories.map(c => <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}><span>{c.name}</span><small>{c.skills.length}</small></button>)}
            <p>Sorted by level, highest first</p>
          </nav>
          <div className="pb-pick-main">
            <label className="pb-pick-search"><Search size={15} aria-hidden="true" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your skills" aria-label="Search your skills" autoFocus /></label>
            {visible.length > 0 && <div className="pb-pick-bulk"><span>{visible.length} {visible.length === 1 ? "skill" : "skills"}</span><button type="button" disabled={pickable.length === 0} onClick={toggleAll}>{allPicked ? "Clear " + scope : "Select " + scope + " (" + pickable.length + ")"}</button></div>}
            <ul className="pb-pick-list">
              {visible.map(s => {
                const on = taken.has(normalize(s.name));
                const checked = selected.includes(s.name);
                return <li key={s.id}><label className={"pb-pick-row" + (checked ? " pb-pick-row-on" : "") + (on ? " pb-pick-row-taken" : "")}>
                  <input type="checkbox" checked={on || checked} disabled={on} onChange={() => toggle(s.name)} />
                  <span className="pb-pick-name">{s.name}</span>
                  {on ? <span className="pb-pick-taken">On this {noun}</span> : <span className={"pb-pick-pill rk-proficiency-" + s.level}>{s.level ? "Lvl " + s.level : "No level"}</span>}
                </label></li>;
              })}
              {visible.length === 0 && <li className="pb-pick-empty">{all.length === 0 ? "You have no skills yet. Add them on the Skills tab." : "No skills match your search."}</li>}
            </ul>
          </div>
        </div>
        <div className="pb-pick-tray" aria-label="Selected skills"><span>Selected</span>
          {selected.length === 0 ? <em>Nothing selected yet</em> : selected.map(name => {
            const level = all.find(s => s.name === name)?.level ?? 0;
            return <span key={name} className={"pb-pick-chip rk-proficiency-" + level}>{name}<button type="button" aria-label={"Deselect " + name} onClick={() => toggle(name)}><X size={12} aria-hidden="true" /></button></span>;
          })}
        </div>
      </div>
      <footer className="rk-form-dialog-footer">
        <button type="button" className="rk-form-dialog-cancel" onClick={onCancel}>Cancel</button>
        <button type="button" className="rk-form-dialog-submit" disabled={selected.length === 0} onClick={() => onAdd(selected)}>{selected.length ? "Add " + selected.length + (selected.length === 1 ? " skill" : " skills") : "Add skills"}</button>
      </footer>
    </div>
  </dialog>, document.body);
}
