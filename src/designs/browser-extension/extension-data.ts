import type { CareerProfile, ResumeSection } from "../resume-studio/resume.types";
import type { ExtensionJob, MatchInsights } from "./extension.types";

export const sampleJob: ExtensionJob = {
  id: "demo-frontend-job",
  company: "Northstar Labs",
  title: "Senior Frontend Developer",
  location: "Bengaluru, India",
  workMode: "Hybrid",
  employment: "Full-time",
  minExperience: "3",
  salary: "",
  source: "LinkedIn",
  url: "",
  description: "Build accessible React interfaces, develop reusable components and improve application performance.\n\nResponsibilities\n• Collaborate with designers and backend engineers.\n• Maintain reusable frontend components and automated tests.\n\nRequired skills\nReact, TypeScript, Next.js, JavaScript, Git, REST APIs and Playwright.\n\nExperience\n3+ years of frontend development experience.",
  requiredSkills: ["React", "TypeScript", "Next.js", "JavaScript", "Git", "REST APIs", "Playwright"],
};

const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
export function splitSkills(value: string): string[] {
  return [...new Map(value.split(/[,\n]+/).map(v => v.trim()).filter(Boolean).map(v => [normalize(v), v])).values()];
}
export function profileSkills(profile: CareerProfile): string[] {
  return splitSkills(profile.sections.filter(s => s.kind === "skills").flatMap(s => s.skillCategories
    ? s.skillCategories.flatMap(c => c.skills.map(skill => skill.name))
    : s.records.flatMap(r => splitSkills(r.values.description || ""))).join("\n"));
}

function monthIndex(value: string | undefined): number | null {
  if (!value || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

export function experienceMonths(profile: CareerProfile, now = new Date()): number | null {
  const currentMonth = now.getFullYear() * 12 + now.getMonth();
  const ranges = profile.sections.filter(s => s.kind === "experience").flatMap(s => s.records.flatMap(r => {
    const start = monthIndex(r.values.start);
    const end = r.current ? currentMonth : monthIndex(r.values.end);
    return start !== null && end !== null && start <= end && start <= currentMonth ? [[start, Math.min(end, currentMonth) + 1]] : [];
  })).sort((a,b) => a[0]-b[0]);
  if (!ranges.length) return null;
  let total = 0;
  let [start,end] = ranges[0];
  for (const [nextStart,nextEnd] of ranges.slice(1)) {
    if (nextStart <= end) end = Math.max(end,nextEnd);
    else { total += end-start; start=nextStart; end=nextEnd; }
  }
  return total + end-start;
}

function roleWords(value: string) {
  const excluded = new Set(["senior","junior","lead","staff","principal","associate","intern","i","ii","iii"]);
  return [...new Set(normalize(value).replace(/front[- ]end/g,"frontend").replace(/back[- ]end/g,"backend").split(/[^a-z0-9]+/).filter(w=>w&&!excluded.has(w)))];
}

export function analyzeJob(job: ExtensionJob, profile: CareerProfile, now = new Date()): MatchInsights {
  const known = new Set(profileSkills(profile).map(normalize));
  const requirements = splitSkills(job.requiredSkills.join("\n"));
  const matched = requirements.filter(skill => known.has(normalize(skill)));
  const missing = requirements.filter(skill => !known.has(normalize(skill)));
  const months = experienceMonths(profile,now);
  const required = job.minExperience.trim() === "" ? null : Number(job.minExperience);
  const hasExperienceRequirement=required!==null&&Number.isFinite(required)&&required>=0;
  const expScore = hasExperienceRequirement&&months!==null ? (required===0?1:Math.min(1,months/(required*12))) : null;
  const terms = roleWords(job.title);
  const titles = [profile.name,...profile.sections.flatMap(s=>s.kind==="personal"?s.records.map(r=>r.values.headline||""):s.kind==="experience"?s.records.map(r=>r.values.title||""):[])].filter(Boolean);
  const roleScore = terms.length&&titles.length ? Math.max(...titles.map(title=>{
    const words=new Set(roleWords(title));
    return terms.filter(word=>words.has(word)).length/terms.length;
  })) : null;
  const metrics = [{value:requirements.length?matched.length/requirements.length:null,weight:60},{value:expScore,weight:25},{value:roleScore,weight:15}].filter((m):m is {value:number;weight:number}=>m.value!==null);
  const score = metrics.length ? Math.round(100*metrics.reduce((sum,m)=>sum+m.value*m.weight,0)/metrics.reduce((sum,m)=>sum+m.weight,0)) : null;
  return {score,matched,missing,experienceScore:expScore,experienceYears:months===null?null:Math.floor(months/12*10)/10,experienceResult:expScore===null?"unknown":expScore>=1?"meets":"partial",roleResult:roleScore===null?"unknown":roleScore>=0.75?"strong":roleScore>0?"partial":"not-found",roleScore};
}

export function tailorSections(sections:ResumeSection[], matched:string[]):ResumeSection[]{
  const priority=new Set(matched.map(normalize));
  const rank=(name:string)=>priority.has(normalize(name))?0:1;
  return structuredClone(sections).filter(s=>s.kind!=="preferences").map(section=>{
    if(section.kind!=="skills")return section;
    if(section.skillCategories){
      const skillCategories=section.skillCategories.map(category=>({...category,skills:[...category.skills].sort((a,b)=>rank(a.name)-rank(b.name))})).sort((a,b)=>Math.min(1,...a.skills.map(skill=>rank(skill.name)))-Math.min(1,...b.skills.map(skill=>rank(skill.name))));
      const description=skillCategories.flatMap(category=>category.skills.map(skill=>skill.name)).join(", ");
      const records=section.records.map((record,index)=>index===0?{...record,values:{...record.values,description}}:record);
      return {...section,skillCategories,records};
    }
    return {...section,records:section.records.map(record=>({...record,values:{...record.values,description:splitSkills(record.values.description||"").sort((a,b)=>rank(a)-rank(b)).join(", ")}}))};
  });
}

export function coverLetterDraft(job:ExtensionJob, profile:CareerProfile, insights:MatchInsights):string{
  const personal=profile.sections.find(s=>s.kind==="personal")?.records[0]?.values;
  const name=personal?.name?.trim()||"[Your name]";
  const skills=insights.matched.length?("My career profile includes experience or skills in "+insights.matched.join(", ")+", which overlap with the requirements for this role."):"I would welcome the opportunity to discuss how my background relates to the requirements of this role.";
  const role=personal?.headline?.trim()||profile.name;
  return `Dear Hiring Team,\n\nI am writing to express my interest in the ${job.title} position at ${job.company}. My background is in ${role}, and I would like to explore how I can contribute to your team.\n\n${skills}\n\nI would appreciate the opportunity to discuss my qualifications and learn more about the role. Thank you for considering my application.\n\nSincerely,\n${name}`;
}
