import type { MonthYear } from "../../../../../design-system/forms/AdvancedFields";
export type Certification={id:string;name:string;issuer:string;issue:MonthYear;expiry:MonthYear;noExpiry:boolean;credentialId:string;url:string;skills:string[];description:string};
export const blankCertification=():Certification=>({id:crypto.randomUUID(),name:"",issuer:"",issue:{month:"",year:""},expiry:{month:"",year:""},noExpiry:false,credentialId:"",url:"",skills:[],description:""});
export const complete=(d:MonthYear)=>/^(?:[1-9]|1[0-2])$/.test(d.month)&&/^\d{4}$/.test(d.year);
export const partial=(d:MonthYear)=>!!(d.month||d.year)&&!complete(d);
export const index=(d:MonthYear)=>Number(d.year)*12+Number(d.month);
export const format=(d:MonthYear)=>["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][Number(d.month)-1]+" "+d.year;
export function safeUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"||u.protocol==="http:";}catch{return false;}}
export function errors(c:Certification){
 const now=new Date();const current=now.getFullYear()*12+now.getMonth()+1;
 return {name:!c.name.trim()?"Enter certification name.":"",issuer:!c.issuer.trim()?"Enter issuing organization.":"",issue:partial(c.issue)?"Select both month and year.":complete(c.issue)&&index(c.issue)>current?"Issue date cannot be in the future.":"",expiry:c.noExpiry?"":partial(c.expiry)?"Select both month and year.":complete(c.issue)&&complete(c.expiry)&&index(c.expiry)<index(c.issue)?"Expiration cannot precede issue date.":"",url:c.url.trim()&&!safeUrl(c.url.trim())?"Enter a valid HTTP or HTTPS URL.":""};
}
export function clean(c:Certification):Certification{return {...c,name:c.name.trim(),issuer:c.issuer.trim(),expiry:c.noExpiry?{month:"",year:""}:c.expiry,credentialId:c.credentialId.trim(),url:c.url.trim(),skills:[...new Set(c.skills.map(s=>s.trim()).filter(Boolean))],description:c.description.trim()};}
export function samples():Certification[]{return [{...blankCertification(),id:"cert-1",name:"AWS Certified Developer – Associate",issuer:"Amazon Web Services",issue:{month:"6",year:"2025"},expiry:{month:"6",year:"2028"},credentialId:"DEMO-AWS-12345",skills:["AWS","Cloud Computing","Serverless","Lambda"],description:"Demonstrates knowledge of developing, deploying and debugging cloud-based applications using AWS services."},{...blankCertification(),id:"cert-2",name:"Professional Scrum Master I",issuer:"Scrum.org",issue:{month:"3",year:"2024"},noExpiry:true}];}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const date=(v:unknown):v is MonthYear=>record(v)&&typeof v.month==="string"&&typeof v.year==="string"&&(v.month===""||/^(?:[1-9]|1[0-2])$/.test(v.month))&&(v.year===""||/^\d{4}$/.test(v.year));
function cert(v:unknown):v is Certification{return record(v)&&["id","name","issuer","credentialId","url","description"].every(k=>typeof v[k]==="string")&&!!v.id&&date(v.issue)&&date(v.expiry)&&typeof v.noExpiry==="boolean"&&Array.isArray(v.skills)&&v.skills.every(s=>typeof s==="string");}
export function parse(v:unknown):{entries:Certification[];draft:Certification|null}{
 if(!record(v)||!Array.isArray(v.entries)||!v.entries.every(cert)||!(v.draft===null||cert(v.draft)))throw Error("Invalid certification JSON. Export sample data for the expected format.");
 const entries=v.entries as Certification[];
 if(new Set(entries.map(c=>c.id)).size!==entries.length||entries.some(c=>Object.values(errors(c)).some(Boolean)))throw Error("Invalid saved certification fields or duplicate IDs.");
 return {entries:entries.map(clean),draft:v.draft as Certification|null};
}
