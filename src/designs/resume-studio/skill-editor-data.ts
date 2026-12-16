import type { ResumeSection, ResumeSkillCategory } from "./resume.types";
import { createId, record } from "./resume-data";
import { normalize } from "../onboarding/pages/professional-background/skills/fixtures";

export function cloneSkillCategories(categories:ResumeSkillCategory[]):ResumeSkillCategory[]{
 return categories.map(c=>({...c,skills:c.skills.map(s=>({...s}))}));
}

/* Legacy drafts used a comma-separated skills field. Match only skills already
   present in that draft to their source category and reference proficiency. */
export function skillCategoriesFor(section:ResumeSection|undefined,source?:ResumeSection):ResumeSkillCategory[]{
 if(!section)return [];
 if(section.skillCategories)return section.skillCategories;
 const names=[...new Map(section.records.flatMap(r=>(r.values.description||"").split(/[,\n]+/)).map(s=>s.trim()).filter(Boolean).map(s=>[normalize(s),s])).values()];
 const wanted=new Map(names.map(n=>[normalize(n),n]));
 const groups:ResumeSkillCategory[]=[];
 for(const c of source?.skillCategories??[]){
   const matching=c.skills.filter(s=>wanted.has(normalize(s.name)));
   if(matching.length){
     groups.push({...c,skills:matching.map(s=>({...s,name:wanted.get(normalize(s.name))??s.name}))});
     for(const s of matching)wanted.delete(normalize(s.name));
   }
 }
 if(wanted.size)groups.push({id:"legacy-other-skills",name:groups.length?"Other Skills":"Technical Skills",skills:[...wanted.values()].map((name,i)=>({id:"legacy-skill-"+i,name,level:0}))});
 return groups;
}

export function appendSkillCategories(existing:ResumeSkillCategory[],incoming:ResumeSkillCategory[]):ResumeSkillCategory[]{
 const next=cloneSkillCategories(existing);
 for(const category of incoming){
   const target=next.find(c=>normalize(c.name)===normalize(category.name));
   if(!target){next.push({...category,id:createId(),skills:category.skills.map(s=>({...s,id:createId()}))});continue;}
   for(const skill of category.skills){
     const old=target.skills.find(s=>normalize(s.name)===normalize(skill.name));
     if(!old)target.skills.push({...skill,id:createId()});
     else if(skill.level>0)old.level=skill.level;
   }
 }
 return next;
}

/* Keep the existing flat document data compatible with export/preview while
   storing the richer editor-only categories and reference proficiency. */
export function updateSkillSection(section:ResumeSection,categories:ResumeSkillCategory[]):ResumeSection{
 const skills=cloneSkillCategories(categories);
 const names=[...new Map(skills.flatMap(c=>c.skills).map(s=>[normalize(s.name),s.name])).values()];
 const existing=section.records[0];
 return {...section,skillCategories:skills,records:[record({description:names.join(", ")},existing?.id)]};
}
