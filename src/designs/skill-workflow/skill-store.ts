import type { Proficiency } from "../../design-system/components/ProficiencyChip";
export type SkillSource={id:string;title:string;company?:string;kind:"job"|"project"|"manual";demo?:boolean};
export type ProjectLink={id:string;name:string;kind:"portfolio"|"workspace";intent:"practice"|"used"};
export type SkillItem={key:string;name:string;category:string;level:Proficiency;learning:"saved"|"learning"|"practicing"|null;confirmedProfiles:string[];sources:SkillSource[];projects:ProjectLink[]};
export type ReviewedJob={id:string;title:string;company:string;skills:string[];demo?:boolean};
export type SkillState={items:SkillItem[];jobs:ReviewedJob[]};
export const skillKey=(name:string)=>name.trim().replace(/\s+/g," ").toLowerCase();
const storageKey="reskit:career-skill-workflow:v1";
let memory:SkillState|undefined;
const listeners=new Set<()=>void>();
export function readSkillState():SkillState{
 if(!memory){try{const raw=localStorage.getItem(storageKey);const parsed=raw?JSON.parse(raw):null;if(parsed&&Array.isArray(parsed.items)&&Array.isArray(parsed.jobs))memory=parsed;}catch{/* session fallback */}}
 return structuredClone(memory??{items:[],jobs:[]});
}
export function subscribeSkills(listener:()=>void){listeners.add(listener);return ()=>{listeners.delete(listener);};}
function write(next:SkillState){memory=structuredClone(next);let persisted=true;try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{persisted=false;}listeners.forEach(fn=>fn());return persisted;}
export function observeJob(job:ReviewedJob){const state=readSkillState();const existing=state.jobs.find(j=>j.id===job.id);const next={...job,skills:[...new Map(job.skills.filter(s=>skillKey(s)).map(s=>[skillKey(s),s.trim()])).values()]};if(existing&&JSON.stringify(existing)===JSON.stringify(next))return true;return write({...state,jobs:[...state.jobs.filter(j=>j.id!==job.id),next]});}
export type SaveInput={name:string;source?:SkillSource;category?:string;level?:Proficiency;profileId?:string;mode:"known"|"learn"|"project";project?:ProjectLink};
export function saveSkill(input:SaveInput){
 const key=skillKey(input.name);if(!key)return false;
 const state=readSkillState();const old=state.items.find(s=>s.key===key);
 const item:SkillItem=old?structuredClone(old):{key,name:input.name.trim(),category:"",level:0,learning:null,confirmedProfiles:[],sources:[],projects:[]};
 if(input.source)item.sources=[...item.sources.filter(s=>s.kind!==input.source!.kind||s.id!==input.source!.id),input.source];
 if(input.mode==="known"){item.category=input.category??item.category;item.level=input.level??item.level;item.confirmedProfiles=[...new Set([...item.confirmedProfiles,input.profileId??"library"])];item.learning=null;}
 if(input.mode==="learn")item.learning=item.learning??"saved";
 if(input.mode==="project"&&input.project){item.projects=[...item.projects.filter(p=>p.kind!==input.project!.kind||p.id!==input.project!.id),input.project];if(!item.confirmedProfiles.length)item.learning=input.project.intent==="used"&&(item.learning===null||item.learning==="saved")?"practicing":item.learning??"saved";}
 return write({...state,items:[...state.items.filter(s=>s.key!==key),item]});
}
export function setLearningStatus(key:string,status:SkillItem["learning"]){const state=readSkillState();return write({...state,items:state.items.map(s=>s.key===key?{...s,learning:status}:s)});}
export function removeSkillProject(key:string,project:ProjectLink){const state=readSkillState();return write({...state,items:state.items.map(s=>s.key===key?{...s,projects:s.projects.filter(p=>p.kind!==project.kind||p.id!==project.id)}:s)});}
export function skillInsights(jobs:ReviewedJob[],known:string[]){const confirmed=new Set(known.map(skillKey));const counts=new Map<string,{key:string;name:string;jobs:ReviewedJob[]}>();for(const job of jobs){for(const name of [...new Map(job.skills.map(s=>[skillKey(s),s])).values()]){const key=skillKey(name);if(!key||confirmed.has(key))continue;const item=counts.get(key)??{key,name,jobs:[]};if(!item.jobs.some(j=>j.id===job.id))item.jobs.push(job);counts.set(key,item);}}return [...counts.values()].sort((a,b)=>b.jobs.length-a.jobs.length||a.name.localeCompare(b.name));}
