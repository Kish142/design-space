import type { Proficiency } from "../../../../../design-system/components/ProficiencyChip";
export type Skill = { id: string; name: string; level: Proficiency };
export type SkillCategory = { id: string; name: string; skills: Skill[] };
export type SkillDraft = { category: string; targetId: string | null; mode: "add" | "edit"; skills: Skill[] };
export const suggestions = ["Technical Skills", "Tools & Platforms", "Soft Skills", "Languages", "Domain Knowledge"];
export const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
export const blankSkill = (): Skill => ({ id: crypto.randomUUID(), name: "", level: 0 });
export function sampleCategories(): SkillCategory[] {
  const make = (id: string, name: string, items: [string, Proficiency][]): SkillCategory => ({ id, name, skills: items.map(([name, level], i) => ({ id: id + "-" + i, name, level })) });
  return [
    make("technical", "Technical Skills", [["React",4],["TypeScript",4],["Next.js",3],["JavaScript",5],["Node.js",2],["HTML & CSS",5],["GraphQL",1]]),
    make("tools", "Tools & Platforms", [["Git",4],["Docker",2],["Figma",3],["VS Code",5]]),
    make("soft", "Soft Skills", [["Communication",4],["Problem-solving",3],["Collaboration",0]]),
  ];
}
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
function skill(v: unknown): v is Skill {
  return object(v) && typeof v.id === "string" && !!v.id && typeof v.name === "string" && typeof v.level === "number" && Number.isInteger(v.level) && v.level >= 0 && v.level <= 5;
}
function unique(values: string[]) { return new Set(values).size === values.length; }
function category(v: unknown): v is SkillCategory {
  return object(v) && typeof v.id === "string" && !!v.id && typeof v.name === "string" && !!normalize(v.name) && Array.isArray(v.skills) && v.skills.length > 0 && v.skills.every(skill) && v.skills.every(s => !!normalize(s.name)) && unique(v.skills.map(s => normalize(s.name))) && unique(v.skills.map(s => s.id));
}
export function parseSkillsData(v: unknown): { categories: SkillCategory[]; draft: SkillDraft | null } {
  if (!object(v) || !Array.isArray(v.categories) || !v.categories.every(category) || !unique(v.categories.map(c => c.id)) || !unique(v.categories.map(c => normalize(c.name)))) throw new Error("Invalid skills JSON: categories and skill names must be unique, with levels 0–5.");
  const d = v.draft;
  if (d !== null && (!object(d) || typeof d.category !== "string" || !(d.targetId === null || typeof d.targetId === "string") || (d.mode !== "add" && d.mode !== "edit") || !Array.isArray(d.skills) || !d.skills.every(skill) || !unique(d.skills.map(s => s.id)) || (d.targetId !== null && !v.categories.some(c => c.id === d.targetId)) || (d.mode === "edit" && d.targetId === null))) throw new Error("Invalid skills draft.");
  return { categories: v.categories, draft: d as SkillDraft | null };
}

/** Quick suggestions for the add-skills row, keyed by normalized category name. */
export const skillSuggestions: Record<string, string[]> = {
  "technical skills": ["JavaScript", "TypeScript", "React", "Node.js", "Python", "SQL", "HTML & CSS", "REST APIs"],
  "tools & platforms": ["Git", "Docker", "Figma", "VS Code", "Jira", "Postman", "AWS"],
  "soft skills": ["Communication", "Leadership", "Problem-solving", "Collaboration", "Time management", "Adaptability"],
  languages: ["English", "Hindi", "Tamil", "Kannada", "Telugu", "Malayalam"],
};
/** Splits typed or pasted text into clean, unique skill names. */
export function splitSkillNames(text: string): string[] {
  const seen = new Set<string>();
  return text.split(/[,;\n]/).map(part => part.trim().replace(/\s+/g, " ")).filter(name => {
    const key = normalize(name);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
