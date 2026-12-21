import { getCareerProfiles } from "./career-library";
import { cloneSections, createId, initialDocument, makeSection, record } from "./resume-data";
import { readSkillState, skillKey } from "../skill-workflow/skill-store";
import { skillCategoriesFor, updateSkillSection } from "./skill-editor-data";
import type { CareerProfile, ResumeDocument } from "./resume.types";

const profileKey="reskit:resume-studio:created-profiles-v1";
const documentKey="reskit:resume-studio:documents-v2";
const metaKey="reskit:resume-studio:profile-meta-v2";
const legacyKey="reskit:resume-studio:design-preview-v1";
export type StudioResume={document:ResumeDocument;updatedAt:number;status:"draft"|"ready"};
type ProfileMeta={names:Record<string,string>;hidden:string[]};
const fallback=new Map<string,string>();
function read<T>(key:string,defaultValue:T):T{
  try{const raw=fallback.get(key)??localStorage.getItem(key);return raw?JSON.parse(raw) as T:defaultValue;}catch{return defaultValue;}
}
function write(key:string,value:unknown):boolean{
  const raw=JSON.stringify(value);fallback.set(key,raw);
  try{localStorage.setItem(key,raw);return true;}catch{return false;}
}
function meta(){return read<ProfileMeta>(metaKey,{names:{},hidden:[]});}
export function readStudioProfiles():CareerProfile[]{
  const base=getCareerProfiles();
  const software:CareerProfile={id:"software",name:"Software Engineer",sections:cloneSections(base[0].sections).map(s=>s.kind==="personal"?{...s,records:s.records.map(r=>({...r,values:{...r.values,headline:"Software Engineer"}}))}:s)};
  const saved=read<CareerProfile[]>(profileKey,[]);
  const reference=base[0].sections.find(s=>s.kind==="skills");
  const migrated=(Array.isArray(saved)?saved:[]).map(profile=>({...profile,sections:profile.sections.map(section=>section.kind==="skills"&&!section.skillCategories?{...section,skillCategories:skillCategoriesFor(section,reference)}:section)}));
  const m=meta();
  const librarySkills=base[0].sections.find(s=>s.kind==="skills")?.skillCategories??[];
  const linked=readSkillState().items.filter(s=>s.confirmedProfiles.length);
  return [base[0],software,base[1],...migrated].filter((p,i,all)=>all.findIndex(x=>x.id===p.id)===i&&!m.hidden.includes(p.id)).map(p=>{
    const additions=linked.filter(s=>s.confirmedProfiles.includes(p.id)&&librarySkills.some(c=>c.skills.some(v=>skillKey(v.name)===s.key)));
    if(!additions.length)return {...p,name:m.names[p.id]??p.name};
    const sections=cloneSections(p.sections);let section=sections.find(s=>s.kind==="skills");
    if(!section){section=makeSection("skills",[record({description:""})]);sections.push(section);}
    const categories=structuredClone(skillCategoriesFor(section,reference));
    for(const item of additions){if(categories.some(c=>c.skills.some(v=>skillKey(v.name)===item.key)))continue;
      const source=librarySkills.find(c=>c.skills.some(v=>skillKey(v.name)===item.key))!;
      let group=categories.find(c=>skillKey(c.name)===skillKey(source.name));if(!group){group={id:"workflow-"+source.id,name:source.name,skills:[]};categories.push(group);}
      const skill=source.skills.find(v=>skillKey(v.name)===item.key)!;group.skills.push({...skill});
    }
    return {...p,name:m.names[p.id]??p.name,sections:sections.map(s=>s.id===section!.id?updateSkillSection(s,categories):s)};
  });
}
function blankDocument(profile:CareerProfile):ResumeDocument {
  const doc=initialDocument();
  const sections=doc.sections.map(s=>{
    const source=profile.sections.find(x=>x.kind===s.kind);
    if(source?.records.length){const copy=cloneSections([source])[0];const result={...s,records:copy.records,skillCategories:copy.skillCategories,visible:s.visible&&source.visible};return s.kind==="skills"&&copy.skillCategories?updateSkillSection(result,copy.skillCategories):result;}
    return {...makeSection(s.kind,[record()],false),title:s.title,visible:s.kind==="personal"};
  });
  return {title:profile.name+" Resume",sections,settings:{...doc.settings,template:profile.id==="software"?"classic":profile.id==="design"?"compact":"modern"}};
}
function allDocuments(){return read<Record<string,StudioResume>>(documentKey,{});}
export function readStudioResume(profile:CareerProfile):StudioResume{
  const existing=allDocuments()[profile.id];
  if(existing)return {...existing,document:{...existing.document,sections:existing.document.sections.map(s=>s.kind==="skills"&&s.skillCategories?updateSkillSection(s,s.skillCategories):s)}};
  if(profile.id==="frontend"){
    const legacy=read<ResumeDocument|null>(legacyKey,null);
    const doc=legacy&&Array.isArray(legacy.sections)&&legacy.settings?legacy:initialDocument();
    return {document:doc,updatedAt:0,status:"draft"};
  }
  return {document:blankDocument(profile),updatedAt:0,status:"draft"};
}
export function saveStudioResume(profile:CareerProfile,document:ResumeDocument):boolean{
  const previous=readStudioResume(profile),changed=JSON.stringify(previous.document)!==JSON.stringify(document);
  const entry:StudioResume={document,updatedAt:changed?Date.now():previous.updatedAt,status:changed?"draft":previous.status};
  return write(documentKey,{...allDocuments(),[profile.id]:entry});
}
// Design C excludes career preferences from the resume without deleting the career-library data.
export function builderDocument(document:ResumeDocument):ResumeDocument{
  return {...document,sections:document.sections.filter(section=>section.kind!=="preferences")};
}
export function createStudioProfile(name:string,source:CareerProfile|undefined,copyDocument?:ResumeDocument):CareerProfile {
  const profile={id:createId(),name,sections:source?cloneSections(source.sections):[]};
  write(profileKey,[...read<CareerProfile[]>(profileKey,[]),profile]);
  const document=copyDocument?{...copyDocument,title:name+" Resume",sections:cloneSections(copyDocument.sections),settings:{...copyDocument.settings}}:blankDocument(profile);
  write(documentKey,{...allDocuments(),[profile.id]:{document,updatedAt:Date.now(),status:"draft"}});
  return profile;
}
export function renameStudioProfile(profile:CareerProfile,name:string){
  const m=meta();write(metaKey,{...m,names:{...m.names,[profile.id]:name}});
  const entry=readStudioResume(profile);
  if(entry.document.title===profile.name+" Resume")entry.document={...entry.document,title:name+" Resume"};
  write(documentKey,{...allDocuments(),[profile.id]:entry});
}
export function removeStudioProfile(profile:CareerProfile){
  const m=meta();write(metaKey,{...m,hidden:[...m.hidden,profile.id]});
  const documents=allDocuments();delete documents[profile.id];write(documentKey,documents);
}
export function setStudioStatus(profile:CareerProfile,status:StudioResume["status"]){
  write(documentKey,{...allDocuments(),[profile.id]:{...readStudioResume(profile),status}});
}
export function downloadResumeText(doc:ResumeDocument){
  const lines=doc.sections.filter(s=>s.visible).flatMap(s=>{
    const records=s.records.map(r=>Object.values(r.values).filter(v=>v.trim()).join("\n")).filter(Boolean);
    return records.length?[s.title.toUpperCase(),...records,""]:[];
  });
  const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=(doc.title.trim()||"resume")+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export const studioOverviewPath="/designs/resume-studio/overview";
export const studioBuilderPath=(id:string)=>"/designs/resume-studio/builder?profile="+encodeURIComponent(id)+"&variant=c";
