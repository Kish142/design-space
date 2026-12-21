import { useEffect, useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { SkillChip } from "../../../../../design-system/components/SkillChip";
import { FieldHint } from "../../../../../design-system/forms/FieldHint";
import { normalize } from "./fixtures";
import { SkillPicker } from "./SkillPicker";
import { findSavedSkill, getSavedSkillCount, setSkillLevel, sortNamesByLevel, useSavedSkills } from "./skill-store";

type Props = { label: string; values: string[]; onChange: (values: string[]) => void; placeholder?: string; help?: string };

/**
 * Skills on a role, project or certificate. Clicking the field (or ArrowDown) floats a suggestion menu from the
 * Skills list. Chips below are split chips: the level shown is the one in the Skills record and editing it there
 * updates everywhere. Remove a chip from its level menu.
 */
export function TechStackField({ label, values, onChange, placeholder = "Search or add a skill", help }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const menuAnchor = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  useSavedSkills();
  const hasSkills = getSavedSkillCount() > 0;

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    menuAnchor.current?.querySelector(".pb-suggest")?.scrollIntoView({ block: "nearest" });
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const has = (name: string) => values.some(v => normalize(v) === normalize(name));
  function addNames(names: string[]) { const fresh = names.filter((n, i) => !has(n) && names.findIndex(m => normalize(m) === normalize(n)) === i); if (fresh.length) onChange([...values, ...fresh]); }
  function addTyped() { const value = text.trim().replace(/\s+/g, " "); if (value) addNames([value]); setText(""); }
  const known = (name: string) => findSavedSkill(name);

  return <div className="rk-field pb-techstack" data-design-id="tag-input" ref={root} onKeyDown={event => { if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); } }}>
    <label htmlFor={id}>{label}<span> (Optional)</span></label>
    <div className="pb-techstack-anchor" ref={menuAnchor}>
      <div className="rk-tag-input">
        <input className="rk-control" id={id} value={text} placeholder={placeholder} aria-expanded={hasSkills ? open : undefined} aria-haspopup={hasSkills ? "dialog" : undefined} autoComplete="off"
          onClick={() => { if (hasSkills) setOpen(true); }} onChange={event => { setText(event.target.value); if (hasSkills) setOpen(true); }}
          onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); addTyped(); } else if (event.key === "ArrowDown" && hasSkills) { event.preventDefault(); setOpen(true); } }} />
        <button className="rk-inline-button" type="button" disabled={!text.trim()} onClick={addTyped}><Plus size={14} /> Add</button>
      </div>
      {open && hasSkills && <SkillPicker existing={values} query={text} onAdd={names => { addNames(names); setOpen(false); }} onAddNew={name => { addNames([name]); setText(""); }} />}
    </div>
    {help && <FieldHint id={id + "-help"}>{help}</FieldHint>}
    {values.length > 0 && <div className="pb-techstack-chips" data-skill-chip-bounds>
      {sortNamesByLevel(values).map(name => { const found = known(name); return <SkillChip key={name} name={found?.skill.name ?? name} unlinked={!found} level={found?.skill.level ?? 0} onLevelChange={level => setSkillLevel(name, level)} onRemove={() => onChange(values.filter(v => v !== name))} />; })}
    </div>}
  </div>;
}
