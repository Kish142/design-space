import { sampleApplications } from "./application-data";
import type { JobApplication } from "./application.types";
const key="reskit:job-applications:prototype-v1";
let memory:JobApplication[]|undefined;
export function readApplications():JobApplication[]{
 if(memory)return structuredClone(memory);
 try{const raw=localStorage.getItem(key);if(raw!==null){const parsed=JSON.parse(raw);if(Array.isArray(parsed)){memory=parsed.map(item=>({...item,contactPhone:typeof item.contactPhone==="string"?item.contactPhone:""}));return structuredClone(memory!);}}}catch{/* fallback to sample data */}
 memory=sampleApplications();return structuredClone(memory);
}
export function saveApplications(items:JobApplication[]){
 memory=structuredClone(items);
 try{localStorage.setItem(key,JSON.stringify(items));return true;}catch{return false;}
}
