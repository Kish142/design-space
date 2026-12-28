import { SkillChip } from "../../../../../design-system/components/SkillChip";
import { findSavedSkill, setSkillLevel, sortNamesByLevel, useSavedSkills } from "./skill-store";

/**
 * Chips for the skills listed on a role, project or certificate. Each chip shows the level from the
 * Skills record and edits it in place, so the change shows up everywhere the skill appears.
 * Unlisted skills start without a level; choosing one files the skill under the right category.
 */
export function LinkedSkillChips({ names, className = "rk-tags" }: { names: string[]; className?: string }) {
  useSavedSkills();
  return <div className={className} data-skill-chip-bounds>
    {sortNamesByLevel(names).map(name => { const found = findSavedSkill(name); return <SkillChip key={name} name={found?.skill.name ?? name} unlinked={!found} level={found?.skill.level ?? 0} onLevelChange={level => setSkillLevel(name, level)} />; })}
  </div>;
}
