import type { MonthYear, RepeatableItem } from "../../../../../design-system/forms/AdvancedFields";
import { blankCertification, clean, complete, errors, index, parse, partial, safeUrl, samples } from "./fixtures";
import type { Certification } from "./fixtures";
import { sampleProjectThumbnail } from "./projectThumbnail.fixture";

export const groupIds = ["certifications", "projects", "publications", "awards", "volunteer"] as const;
export type Group = typeof groupIds[number];
export type OtherGroup = Exclude<Group, "certifications">;
export type OtherEntry = {
  id: string; group: OtherGroup; name: string; organization: string; role: string;
  type: string; start: MonthYear; end: MonthYear; current: boolean;
  url: string; secondaryUrl: string; skills: string[]; authors: string[];
  description: string; highlights: RepeatableItem[]; thumbnail?:string;
};
export type Entry = ({group:"certifications"} & Certification) | OtherEntry;
export const thumbnailMaxBytes=500*1024;
export const thumbnailMimeTypes=["image/png","image/jpeg","image/webp","image/gif"];
export function isProjectThumbnail(value:unknown):value is string{
 if(typeof value!=="string")return false;
 if(value==="")return true;
 const match=value.match(/^data:image\/(?:png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/);
 if(!match||match[1].length%4!==0)return false;
 return match[1].length*3/4-(match[1].endsWith("==")?2:match[1].endsWith("=")?1:0)<=thumbnailMaxBytes;
}
export const groupLabels: Record<Group,string> = {certifications:"Certification",projects:"Project",publications:"Publication",awards:"Award / Honor",volunteer:"Volunteer Experience"};
export const projectTypes = ["Personal", "Professional", "Academic", "Open source", "Freelance", "Other"];
export const publicationTypes = ["Research paper", "Journal article", "Conference paper", "Book", "Book chapter", "Article / Blog", "Other"];
const emptyDate = ():MonthYear => ({month:"",year:""});
export function blankEntry(group:Group):Entry {
  if(group==="certifications") return {...blankCertification(),group};
  return {id:crypto.randomUUID(),group,name:"",organization:"",role:"",type:"",start:emptyDate(),end:emptyDate(),current:false,url:"",secondaryUrl:"",skills:[],authors:[],description:"",highlights:[]};
}
const currentMonth=()=>{const now=new Date();return now.getFullYear()*12+now.getMonth()+1;};
export function entryErrors(item:Entry):Record<string,string> {
  if(item.group==="certifications")return errors(item);
  const range=item.group==="projects"||item.group==="volunteer";
  return {
    name:!item.name.trim()?"Enter "+(item.group==="volunteer"?"organization name":item.group==="awards"?"award or honor name":groupLabels[item.group].toLowerCase()+" title")+".":"",
    role:item.group==="volunteer"&&!item.role.trim()?"Enter volunteer role.":"",
    start:partial(item.start)?"Select both month and year.":complete(item.start)&&index(item.start)>currentMonth()?"Date cannot be in the future.":"",
    end:!range||item.current?"":partial(item.end)?"Select both month and year.":complete(item.end)&&index(item.end)>currentMonth()?"End date cannot be in the future.":complete(item.start)&&complete(item.end)&&index(item.end)<index(item.start)?"End date cannot precede start date.":"",
    url:item.url.trim()&&!safeUrl(item.url.trim())?"Enter a valid HTTP or HTTPS URL.":"",
    secondaryUrl:item.secondaryUrl.trim()&&!safeUrl(item.secondaryUrl.trim())?"Enter a valid HTTP or HTTPS URL.":"",
    thumbnail:item.thumbnail!==undefined&&(!isProjectThumbnail(item.thumbnail)||(item.group!=="projects"&&!!item.thumbnail))?"Choose a PNG, JPG, WebP or GIF up to 500 KB.":"",
    type:item.type&&item.group==="projects"&&!projectTypes.includes(item.type)?"Select a valid project type.":item.type&&item.group==="publications"&&!publicationTypes.includes(item.type)?"Select a valid publication type.":""
  };
}
export function cleanEntry(item:Entry):Entry {
  if(item.group==="certifications")return {...clean(item),group:item.group};
  const tags=(values:string[])=>[...new Set(values.map(v=>v.trim()).filter(Boolean))];
  return {...item,name:item.name.trim(),organization:item.organization.trim(),role:item.role.trim(),url:item.url.trim(),secondaryUrl:item.secondaryUrl.trim(),description:item.description.trim(),end:item.current?emptyDate():item.end,skills:tags(item.skills),authors:tags(item.authors),highlights:item.highlights.map(h=>({...h,value:h.value.trim()})).filter(h=>h.value)};
}
function otherSample(group:OtherGroup,values:Partial<OtherEntry>):OtherEntry {
  return {...blankEntry(group),...values,group} as OtherEntry;
}
export function sampleEntries(refined=false):Entry[]{
  return [
    ...samples().map(c=>({...c,group:"certifications" as const})),
    otherSample("projects",{id:"project-1",...(refined?{thumbnail:sampleProjectThumbnail}:{}),name:"Career management platform",role:"Frontend developer",type:"Personal",start:{month:"1",year:"2025"},current:true,skills:["React","TypeScript","Tailwind CSS"],description:"Built a workspace for managing career profiles and tailored resumes.",highlights:[{id:"project-highlight-1",value:"Created reusable form controls and accessible navigation."}]}),
    otherSample("projects",{id:"project-2",name:"Analytics dashboard",type:"Professional",role:"Full-stack developer",start:{month:"2",year:"2024"},end:{month:"8",year:"2024"},skills:["PostgreSQL","React"],description:"Developed reporting views for operational metrics."}),
    otherSample("publications",{id:"publication-1",name:"Designing Accessible Web Interfaces",organization:"Example Engineering Journal",type:"Article / Blog",start:{month:"5",year:"2025"},authors:["Alex Morgan","Jordan Lee"],description:"An overview of practical accessibility patterns for interactive forms."}),
    otherSample("awards",{id:"award-1",name:"Excellence in Engineering",organization:"Example Technology Community",start:{month:"12",year:"2024"},description:"Recognized for contributions to shared frontend tooling."}),
    otherSample("volunteer",{id:"volunteer-1",name:"Community Coding Club",role:"Volunteer mentor",organization:"Education",start:{month:"3",year:"2024"},current:true,skills:["Mentoring","JavaScript"],description:"Helped learners build confidence with web development.",highlights:[{id:"volunteer-highlight-1",value:"Facilitated beginner-friendly coding workshops."}]})
  ];
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const date=(v:unknown):v is MonthYear=>record(v)&&typeof v.month==="string"&&typeof v.year==="string"&&(v.month===""||/^(?:[1-9]|1[0-2])$/.test(v.month))&&(v.year===""||/^\d{4}$/.test(v.year));
const tags=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(t=>typeof t==="string");
function readEntry(v:unknown,draft:boolean):Entry {
  if(!record(v))throw Error("Invalid additional entry.");
  if(v.group===undefined||v.group==="certifications"){
    const result=parse(draft?{entries:[],draft:v}:{entries:[v],draft:null});
    const cert=draft?result.draft:result.entries[0];
    if(!cert)throw Error("Invalid certification.");
    return {...cert,group:"certifications"};
  }
  if(!groupIds.includes(v.group as Group)||!["id","name","organization","role","type","url","secondaryUrl","description"].every(k=>typeof v[k]==="string")||!v.id||!date(v.start)||!date(v.end)||typeof v.current!=="boolean"||!tags(v.skills)||!tags(v.authors)||!Array.isArray(v.highlights)||!v.highlights.every(h=>record(h)&&typeof h.id==="string"&&!!h.id&&typeof h.value==="string"))throw Error("Invalid additional entry fields.");
  if(v.thumbnail!==undefined&&(!isProjectThumbnail(v.thumbnail)||(v.group!=="projects"&&!!v.thumbnail)))throw Error("Invalid project thumbnail.");
  const item=v as OtherEntry;
  if(new Set(item.highlights.map(h=>h.id)).size!==item.highlights.length)throw Error("Duplicate highlight IDs.");
  if(!draft&&Object.values(entryErrors(item)).some(Boolean))throw Error("Invalid saved entry fields.");
  return draft?item:cleanEntry(item);
}
export function parseAdditional(v:unknown):{entries:Entry[];draft:Entry|null}{
  if(!record(v)||!Array.isArray(v.entries)||!("draft" in v))throw Error("Invalid additional JSON. Export sample data for the expected format.");
  const entries=v.entries.map(item=>readEntry(item,false));
  if(new Set(entries.map(e=>e.id)).size!==entries.length)throw Error("Duplicate entry IDs.");
  const draft=v.draft===null?null:readEntry(v.draft,true);
  if(draft&&entries.some(e=>e.id===draft.id&&e.group!==draft.group))throw Error("Draft category does not match saved entry.");
  return {entries,draft};
}
