import "./components.css";

export const proficiencyNames = ["Not specified", "Beginner", "Elementary", "Intermediate", "Advanced", "Expert"] as const;
export type Proficiency = 0 | 1 | 2 | 3 | 4 | 5;
export function ProficiencyChip({ name, level }: { name: string; level: Proficiency }) {
  return <span className={"rk-proficiency rk-proficiency-" + level} data-design-id="proficiency-chip" title={proficiencyNames[level]} aria-label={name + ", " + (level ? "Level " + level + ", " : "") + proficiencyNames[level]}>
    <span>{name}</span>{level > 0 && <span className="rk-proficiency-level">Lvl {level}</span>}
  </span>;
}
