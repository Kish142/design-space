import { useState } from "react";
import { TagInput } from "../../../../../design-system/forms/AdvancedFields";
import { normalize } from "./fixtures";
import { SkillPicker } from "./SkillPicker";
import { getSavedSkillCount, useSavedSkills } from "./skill-store";

type Props = { label: string; values: string[]; onChange: (values: string[]) => void; placeholder?: string; help?: string; noun?: string };

/** Tag input for the skills on a role, project or certificate, whose suggestion panel (click the field, or press ArrowDown) fetches from the Skills list. */
export function TechStackField({ label, values, onChange, placeholder, help, noun = "role" }: Props) {
  const [open, setOpen] = useState(false);
  useSavedSkills();
  const total = getSavedSkillCount();
  function add(names: string[]) {
    const have = new Set(values.map(normalize));
    onChange([...values, ...names.filter(n => !have.has(normalize(n)))]);
    setOpen(false);
  }
  return <div className="pb-techstack">
    <TagInput label={label} optional values={values} onChange={onChange} placeholder={placeholder} help={help} onOpenSuggestions={total > 0 ? () => setOpen(true) : undefined} />
    {open && <SkillPicker existing={values} onAdd={add} onCancel={() => setOpen(false)} noun={noun} />}
  </div>;
}
