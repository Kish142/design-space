import { useSyncExternalStore } from "react";
import type { Proficiency } from "../../../../../design-system/components/ProficiencyChip";
import { normalize, parseSkillsData, sampleCategories } from "./fixtures";
import type { SkillCategory } from "./fixtures";

/**
 * The single Skills record. Every screen that shows a skill with a level (Skills page, My Profile,
 * a role's tech stack) reads and writes here, so a level changed in one place updates everywhere.
 */
const storageKey = "reskit:career-library:skill-categories-v1";
let categories: SkillCategory[] = [];
let hasStored = false;
try { const raw = localStorage.getItem(storageKey); if (raw !== null) { categories = parseSkillsData({ categories: JSON.parse(raw), draft: null }).categories; hasStored = true; } } catch { /* use session data */ }
const listeners = new Set<() => void>();

export const hasSavedSkillCategories = () => hasStored;
export const getSavedSkillCategories = () => structuredClone(categories);
export const getSavedSkillCount = () => categories.reduce((total, category) => total + category.skills.length, 0);
export function saveSkillCategories(next: SkillCategory[]) {
  categories = next; hasStored = true;
  let persisted = true;
  try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { persisted = false; }
  listeners.forEach(listener => listener());
  return persisted;
}
export function subscribeSkills(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }
const snapshot = () => categories;
/** Re-renders when the Skills record changes; returns the current categories (do not mutate). */
export const useSavedSkills = () => useSyncExternalStore(subscribeSkills, snapshot, snapshot);

export const fallbackCategory = "Others";
const rules: [string, RegExp][] = [
  ["Languages", /^(english|hindi|tamil|kannada|telugu|malayalam|french|german|spanish|japanese|mandarin|arabic|bengali|marathi|gujarati|urdu)$/],
  ["Soft Skills", /(communication|leadership|collaboration|teamwork|problem.?solving|time management|adaptability|mentoring|negotiation|creativity|critical thinking|presentation|stakeholder)/],
  ["Tools & Platforms", /^(git|github|gitlab|bitbucket|docker|kubernetes|jira|figma|postman|aws|azure|gcp|vercel|netlify|jenkins|terraform|vs ?code|linux|slack|notion|storybook|webpack|vite|npm|yarn|sentry|datadog|firebase|supabase|nginx)\b/],
  ["Technical Skills", /(javascript|typescript|react|angular|vue|svelte|next\.?js|nuxt|node|express|python|django|flask|java\b|kotlin|swift|golang|\bgo\b|rust|c\+\+|c#|\.net|php|ruby|rails|sql|mongo|postgres|mysql|redis|graphql|rest|api|html|css|sass|tailwind|redux|jest|cypress|playwright|testing|machine learning|data|flutter|android|ios)/],
];
/**
 * Prototype stand-in for the AI call that files a new skill into a category. Returns a category
 * name, or "Others" when nothing matches. Replace the body with the real model call; callers
 * only depend on the returned name.
 */
export function suggestSkillCategory(skill: string): string {
  const key = normalize(skill);
  return rules.find(([, pattern]) => pattern.test(key))?.[0] ?? fallbackCategory;
}

export function findSavedSkill(name: string) {
  const key = normalize(name);
  for (const category of categories) { const skill = category.skills.find(s => normalize(s.name) === key); if (skill) return { category, skill }; }
  return null;
}
/**
 * Sets a skill's level in the Skills record. A skill that is not there yet is added to the category
 * the AI picks (or "Others"). Setting "not set" on a skill that is not there does nothing.
 */
export function setSkillLevel(name: string, level: Proficiency) {
  const clean = name.trim().replace(/\s+/g, " ");
  const found = findSavedSkill(clean);
  if (found) { saveSkillCategories(categories.map(c => c.id === found.category.id ? { ...c, skills: c.skills.map(s => s.id === found.skill.id ? { ...s, level } : s) } : c)); return; }
  if (!clean || level === 0) return;
  const target = suggestSkillCategory(clean);
  const skill = { id: crypto.randomUUID(), name: clean, level };
  const existing = categories.find(c => normalize(c.name) === normalize(target));
  saveSkillCategories(existing ? categories.map(c => c.id === existing.id ? { ...c, skills: [...c.skills, skill] } : c) : [...categories, { id: crypto.randomUUID(), name: target, skills: [skill] }]);
}

/**
 * Roles, projects and certificates list skills by name. Each registers a getter here so the Skills page
 * can warn before a delete ("used in N places") without importing those screens.
 */
const usageProviders: (() => string[])[] = [];
export function registerSkillUsage(provider: () => string[]) { usageProviders.push(provider); }
export function countSkillUsage(names: string[]) {
  const wanted = new Set(names.map(normalize));
  return usageProviders.reduce((total, provider) => total + provider().filter(name => wanted.has(normalize(name))).length, 0);
}

/** Orders skill names from Level 5 down to Level 1, with unset and unlisted skills last. Keeps the original order within a level. */
export function sortNamesByLevel(names: string[]) {
  const level = (name: string) => findSavedSkill(name)?.skill.level ?? 0;
  return names.map((name, index) => ({ name, index, level: level(name) })).sort((a, b) => b.level - a.level || a.index - b.index).map(item => item.name);
}

// Explicit confirmation preserves the chosen category and any existing proficiency.
export function addConfirmedCareerSkill(name: string, category: string, level: Proficiency) {
  const clean = name.trim().replace(/\s+/g, " ");
  const groupName = category.trim().replace(/\s+/g, " ");
  if (!clean || !groupName) return false;
  const next = hasStored ? getSavedSkillCategories() : sampleCategories();
  if (!next.some(c => c.skills.some(s => normalize(s.name) === normalize(clean)))) {
    let group = next.find(c => normalize(c.name) === normalize(groupName));
    if (!group) {
      group = { id: crypto.randomUUID(), name: groupName, skills: [] };
      next.push(group);
    }
    group.skills.push({ id: crypto.randomUUID(), name: clean, level });
  }
  return saveSkillCategories(next);
}
