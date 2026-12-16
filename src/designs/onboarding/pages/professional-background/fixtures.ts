import type { MonthYear, RepeatableItem } from "../../../../design-system/forms/AdvancedFields";

export type Experience = {
  id: string; companyGroupId?: string; isPromotion?:boolean; company: string; job: string; employment: string; location: string;
  start: MonthYear; end: MonthYear; current: boolean; mode: string; skills: string[];
  summary: string; responsibilities: RepeatableItem[]; achievements: RepeatableItem[];
};
export function blankExperience(): Experience {
  return { id: crypto.randomUUID(), company: "", job: "", employment: "", location: "", start: { month: "", year: "" }, end: { month: "", year: "" }, current: false, mode: "", skills: [], summary: "", responsibilities: [], achievements: [] };
}
export function sampleExperiences(): Experience[] {
  return [
    { ...blankExperience(), id: "sample-1", company: "Open Financial Technology", job: "Frontend Developer", employment: "Full-time", location: "Bengaluru, India", start: { month: "1", year: "2023" }, current: true, mode: "Hybrid", skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"], summary: "Developed scalable frontend applications for financial technology products, focusing on reusable components and application performance.", responsibilities: [{ id: "r1", value: "Developed and maintained reusable UI components." }, { id: "r2", value: "Collaborated with designers and backend engineers." }], achievements: [{ id: "a1", value: "Improved application performance by 30%." }, { id: "a2", value: "Reduced development time through reusable components." }] },
    { ...blankExperience(), id: "sample-2", company: "Vertex Labs", job: "Junior Software Developer", employment: "Full-time", location: "Bengaluru, India", start: { month: "6", year: "2021" }, end: { month: "12", year: "2022" }, mode: "On-site", skills: ["JavaScript", "React", "CSS"], summary: "Built responsive web applications and collaborated with cross-functional teams.", responsibilities: [{ id: "r3", value: "Implemented responsive layouts and fixed UI defects." }] },
    { ...blankExperience(), id: "sample-3", company: "Cloud Technologies", job: "Software Engineer Intern", employment: "Internship", location: "Bengaluru, India", start: { month: "1", year: "2021" }, end: { month: "5", year: "2021" }, mode: "Remote", skills: ["HTML", "CSS", "JavaScript"], summary: "Supported development and testing of internal web tools." },
  ];
}
export function experienceGroupKey(item:Experience) {
  return item.companyGroupId || "legacy:"+item.company.trim().toLocaleLowerCase();
}
export function sampleExperienceTimeline():Experience[]{
 const [current,...previous]=sampleExperiences();
 const groupId="sample-company-oft";
 const earlier:Experience={...current,id:"sample-1-earlier",companyGroupId:groupId,job:"Frontend Developer",current:false,end:{month:"8",year:"2024"},summary:"Built and maintained responsive product interfaces.",achievements:[{id:"earlier-achievement",value:"Introduced reusable UI components across product modules."}]};
 return [{...current,companyGroupId:groupId,job:"Senior Frontend Developer",isPromotion:true,start:{month:"9",year:"2024"}},earlier,...previous];
}
function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function date(value: unknown): value is MonthYear { return record(value) && typeof value.month === "string" && typeof value.year === "string" && (value.month === "" || /^(?:[1-9]|1[0-2])$/.test(value.month)) && (value.year === "" || /^\d{4}$/.test(value.year)); }
function items(value: unknown): value is RepeatableItem[] { return Array.isArray(value) && value.every(v => record(v) && typeof v.id === "string" && typeof v.value === "string") && new Set(value.map(v => v.id)).size === value.length; }
function experience(value: unknown): value is Experience {
  return record(value) && ["id","company","job","employment","location","mode","summary"].every(key => typeof value[key] === "string") && (value.companyGroupId===undefined||typeof value.companyGroupId==="string") && (value.isPromotion===undefined||typeof value.isPromotion==="boolean") && typeof value.current === "boolean" && date(value.start) && date(value.end) && Array.isArray(value.skills) && value.skills.every(s => typeof s === "string") && items(value.responsibilities) && items(value.achievements);
}
export function parseExperienceData(value: unknown): { entries: Experience[]; draft: Experience | null; noExperience: boolean } {
  if (!record(value) || !Array.isArray(value.entries) || !value.entries.every(experience) || !(value.draft === null || experience(value.draft)) || typeof value.noExperience !== "boolean") throw new Error("Invalid experience JSON. Export a sample to see the expected format.");
  const entries = value.entries as Experience[];
  const validDate = (d: MonthYear) => !!d.month && !!d.year;
  const monthIndex = (d: MonthYear) => Number(d.year) * 12 + Number(d.month);
  if (new Set(entries.map(e => e.id)).size !== entries.length || entries.some(e => !e.id || !e.company.trim() || !e.job.trim() || !validDate(e.start) || (!e.current && (!validDate(e.end) || monthIndex(e.end) < monthIndex(e.start))))) throw new Error("Saved entries must have unique IDs, company, job and valid employment dates.");
  return { entries, draft: value.draft as Experience | null, noExperience: value.noExperience && entries.length === 0 };
}
