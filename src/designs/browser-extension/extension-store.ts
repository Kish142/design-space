import { sampleJob } from "./extension-data";
import type { ExtensionJob } from "./extension.types";

type ExtensionState={job:ExtensionJob;savedJobs:ExtensionJob[];profileId:string;generatedResumes?:Record<string,string[]>};
const key="reskit:extension-design:v1";
let memory:ExtensionState|undefined;
const initial=():ExtensionState=>({job:structuredClone(sampleJob),savedJobs:[],profileId:"frontend"});
export function readExtension():ExtensionState{
  if(memory)return structuredClone(memory);
  try{const raw=localStorage.getItem(key);if(raw){const data=JSON.parse(raw);if(data?.job&&Array.isArray(data.job.requiredSkills)&&Array.isArray(data.savedJobs)&&typeof data.profileId==="string"){memory=data;return structuredClone(memory!);}}}catch{/* storage unavailable */}
  memory=initial();return structuredClone(memory);
}
export function saveExtension(state:ExtensionState):boolean{
  memory=structuredClone(state);
  try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{return false;}
}
