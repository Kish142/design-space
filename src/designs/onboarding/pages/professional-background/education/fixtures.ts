import type { MonthYear } from "../../../../../design-system/forms/AdvancedFields";

export const gradingSystems = ["Not specified", "CGPA", "GPA", "Percentage", "Letter grade", "Other"] as const;
export type GradingSystem = typeof gradingSystems[number];
export type Education = { id: string; institution: string; degree: string; field: string; location: string; start: MonthYear; end: MonthYear; current: boolean; grading: GradingSystem; score: string; scale: string; coursework: string[]; activities: string; description: string };
export const blankEducation = (): Education => ({ id: crypto.randomUUID(), institution: "", degree: "", field: "", location: "", start: {month:"",year:""}, end: {month:"",year:""}, current:false, grading:"Not specified", score:"", scale:"", coursework:[], activities:"", description:"" });
export const monthIndex = (d: MonthYear) => Number(d.year)*12+Number(d.month);
export const formatDate = (d: MonthYear) => ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(d.month)-1]+" "+d.year;
export const hasDate = (d: MonthYear) => /^(?:[1-9]|1[0-2])$/.test(d.month) && /^\d{4}$/.test(d.year);
export function gradeError(e: Education): string {
  if(e.grading==="Not specified" || !e.score.trim() && !e.scale.trim()) return "";
  if(e.grading==="CGPA" || e.grading==="GPA") {
    if(!e.score.trim() || !e.scale.trim() || !Number.isFinite(Number(e.score)) || !Number.isFinite(Number(e.scale)) || Number(e.scale)<=0 || Number(e.score)<0 || Number(e.score)>Number(e.scale)) return "Enter a score between zero and the maximum scale.";
  } else if(e.grading==="Percentage" && (!e.score.trim() || !Number.isFinite(Number(e.score)) || Number(e.score)<0 || Number(e.score)>100)) return "Enter a percentage between 0 and 100.";
  return "";
}
export function cleanEducation(e: Education): Education {
  return {...e,institution:e.institution.trim(),degree:e.degree.trim(),field:e.field.trim(),location:e.location.trim(),end:e.current?{month:"",year:""}:e.end,score:e.grading==="Not specified"?"":e.score.trim(),scale:e.grading==="CGPA"||e.grading==="GPA"?e.scale.trim():"",coursework:[...new Set(e.coursework.map(s=>s.trim()).filter(Boolean))],activities:e.activities.trim(),description:e.description.trim()};
}
export function sortEducation(entries: Education[]) { return [...entries].sort((a,b)=>Number(b.current)-Number(a.current)||monthIndex(b.current?b.start:b.end)-monthIndex(a.current?a.start:a.end)); }
export function sampleEducation(): Education[] {
  return [
    {...blankEducation(),id:"edu-1",institution:"Visvesvaraya Technological University",degree:"Bachelor of Engineering",field:"Computer Science and Engineering",location:"Belagavi, Karnataka, India",start:{month:"8",year:"2018"},end:{month:"6",year:"2022"},grading:"CGPA",score:"8.6",scale:"10",coursework:["Data Structures","Operating Systems","Computer Networks","Database Management"],activities:"Member of the university coding club and participated in intercollegiate hackathons.",description:"Focused on software engineering, application development and computer science fundamentals."},
    {...blankEducation(),id:"edu-2",institution:"National Public School",degree:"Higher Secondary Education",field:"Science",location:"Bengaluru, Karnataka, India",start:{month:"6",year:"2016"},end:{month:"3",year:"2018"},grading:"Percentage",score:"92"},
  ];
}
const record = (v:unknown):v is Record<string,unknown> => !!v && typeof v==="object" && !Array.isArray(v);
const date = (v:unknown):v is MonthYear => record(v) && typeof v.month==="string" && typeof v.year==="string" && (v.month===""||/^(?:[1-9]|1[0-2])$/.test(v.month)) && (v.year===""||/^\d{4}$/.test(v.year));
function education(v:unknown):v is Education {
  return record(v) && ["id","institution","degree","field","location","score","scale","activities","description"].every(k=>typeof v[k]==="string") && !!v.id && date(v.start) && date(v.end) && typeof v.current==="boolean" && gradingSystems.some(g=>g===v.grading) && Array.isArray(v.coursework) && v.coursework.every(s=>typeof s==="string");
}
export function parseEducationData(v:unknown):{entries:Education[];draft:Education|null} {
  if(!record(v)||!Array.isArray(v.entries)||!v.entries.every(education)||!(v.draft===null||education(v.draft))) throw new Error("Invalid education JSON. Export sample entries for the expected format.");
  const entries=v.entries as Education[];
  if(new Set(entries.map(e=>e.id)).size!==entries.length||entries.some(e=>!e.institution.trim()||!e.degree.trim()||!hasDate(e.start)||(!e.current&&(!hasDate(e.end)||monthIndex(e.end)<monthIndex(e.start)))||!!gradeError(e))) throw new Error("Saved qualifications must have unique IDs, required fields, valid dates and grades.");
  return {entries:sortEducation(entries.map(cleanEducation)),draft:v.draft as Education|null};
}
