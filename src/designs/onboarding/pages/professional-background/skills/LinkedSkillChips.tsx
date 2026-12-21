import { SkillChip } from "../../../../../design-system/components/SkillChip";
import { findSavedSkill, setSkillLevel, useSavedSkills } from "./skill-store";

/**
 * Chips for the skills listed on a role, project or certificate. Each chip shows the level from the
 * Skills record and edits it in place, so the change shows up everywhere the skill appears.
 * Unlisted skills start without a level; choosing one files the skill under the right category.
 */
export function LinkedSkillChips({ names, className = "rk-tags" }: { names: string[]; className?: string }) {
  useSavedSkills();
  return <div className={className} data-skill-chip-bounds>
    {names.map(name => <SkillChip key={name} name={name} level={findSavedSkill(name)?.skill.level ?? 0} onLevelChange={level => setSkillLevel(name, level)} />)}
  </div>;
}
