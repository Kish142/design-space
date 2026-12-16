import type { ApplicationFilter, ApplicationStatus, JobApplication } from "./application.types";

export const applicationPath="/designs/job-applications/overview";
export const statusLabels:Record<ApplicationStatus,string>={applied:"Applied",shortlisted:"Shortlisted",interviewing:"Interviewing",offer:"Offer received",rejected:"Rejected",accepted:"Offer accepted","on-hold":"On hold",withdrawn:"Withdrawn"};
export const summaryStatuses=["all","shortlisted","interviewing","offer","rejected"] as const;
export const sources=["LinkedIn","Company website","Job portal","Referral","Recruiter","Other"];
export const localDate=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
function relativeDate(days:number){const date=new Date();date.setDate(date.getDate()+days);return localDate(date);}
export function blankApplication():JobApplication{
 return {id:crypto.randomUUID(),company:"",logoUrl:"",title:"",description:"",location:"",workMode:"",employment:"",contact:"",contactRole:"",contactEmail:"",contactPhone:"",status:"applied",appliedDate:localDate(),source:"",jobUrl:"",resumeProfileId:"",followUp:"",notes:"",history:[]};
}
type Sample=[company:string,title:string,status:ApplicationStatus,location:string,mode:string,contact:string,role:string,description:string];
const samples:Sample[]=[
 ["Northstar Labs","Senior Frontend Developer","interviewing","Bengaluru","Hybrid","Alex R.","Talent acquisition","Build accessible React interfaces, develop reusable components and improve application performance."],
 ["Vertex Labs","Software Engineer","shortlisted","Bengaluru","On-site","Hiring team","Careers portal","Develop modern web applications using Next.js and JavaScript."],
 ["Cloud Technologies","UI Engineer","applied","","Remote","","","Build and maintain scalable design systems and responsive interfaces."],
 ["Scale Products","Frontend Engineer","offer","Bengaluru","Hybrid","Taylor K.","Recruiter","Develop customer-facing web applications and collaborate with cross-functional teams."],
 ["Innova Systems","React Developer","rejected","","Remote","Hiring team","Careers portal","Develop React components and integrate REST APIs."],
 ["Atlas Software","Frontend Developer","applied","Chennai","Hybrid","","","Build high-quality product interfaces."],
 ["Maple Digital","Software Engineer","applied","Bengaluru","Hybrid","","","Develop scalable web services and interfaces."],
 ["Orbit Works","UI Developer","shortlisted","Pune","Hybrid","","","Create responsive and accessible user interfaces."],
 ["Cobalt Studio","Frontend Engineer","applied","","Remote","","","Implement product designs and reusable components."],
 ["Brightwell Tech","React Developer","rejected","Bengaluru","On-site","","","Build maintainable React applications."],
 ["Riverstone Labs","Web Developer","interviewing","Hyderabad","Hybrid","","","Develop web applications and improve performance."],
 ["Pioneer Systems","Frontend Developer","applied","","Remote","","","Implement modern frontend features."],
 ["Oakline Digital","UI Engineer","applied","Bengaluru","Hybrid","","","Maintain a component library and design system."],
 ["Crestwave","Software Engineer","shortlisted","Chennai","On-site","","","Collaborate on product engineering."],
 ["Summit Products","Frontend Engineer","rejected","Bengaluru","Hybrid","","","Build customer-facing product experiences."],
 ["Silverleaf Labs","React Developer","offer","","Remote","","","Develop and maintain frontend platforms."],
 ["Horizon Works","UI Developer","applied","Pune","Hybrid","","","Create accessible product interfaces."],
 ["Fieldstone Tech","Frontend Engineer","interviewing","Bengaluru","Hybrid","","","Build scalable UI components."],
 ["Bluepeak Studio","Software Engineer","applied","","Remote","","","Deliver web application features."],
 ["Clearwater Systems","Frontend Developer","rejected","Chennai","On-site","","","Develop responsive browser experiences."],
 ["Foundry Digital","UI Engineer","shortlisted","Bengaluru","Hybrid","","","Build reusable UI systems."],
 ["Willow Software","React Developer","applied","","Remote","","","Improve frontend quality and accessibility."],
 ["Meridian Works","Frontend Engineer","rejected","Pune","Hybrid","","","Deliver high-performance web applications."],
 ["Acorn Labs","Software Engineer","applied","Bengaluru","Hybrid","","","Develop product features with a cross-functional team."],
];
export function sampleApplications():JobApplication[]{
 return samples.map(([company,title,status,location,workMode,contact,contactRole,description],i)=>{
   const appliedDate=relativeDate(-i-2);
   const history=[{status:"applied" as const,at:appliedDate+"T09:00:00"},...(status==="applied"?[]:[{status,at:relativeDate(-i-1)+"T12:00:00"}])];
   return {...blankApplication(),id:"sample-"+(i+1),company,title,status,location,workMode,contact,contactRole,contactEmail:i===0?"alex@northstar.example":i===1?"careers@vertex.example":"",contactPhone:i===0?"+1 202-555-0142":i===3?"+1 202-555-0147":"",description,history,appliedDate,employment:i===4?"Contract":"Full-time",source:sources[i%sources.length],resumeProfileId:i===0?"frontend":"",followUp:[0,1,10].includes(i)?relativeDate(i===0?1:0):""};
 });
}
export function countApplications(items:JobApplication[],status:ApplicationFilter){return status==="all"?items.length:items.filter(a=>a.status===status).length;}
export function needsFollowUp(item:JobApplication,today=localDate(),end=relativeDate(3)){
 return !!item.followUp&&item.followUp<=end&&!!today&&!["rejected","withdrawn","accepted"].includes(item.status);
}
export function changeApplicationStatus(item:JobApplication,status:ApplicationStatus,at=new Date().toISOString()):JobApplication{
 return item.status===status?item:{...item,status,history:[...item.history,{status,at}]};
}
export function filterApplications(items:JobApplication[],options:{query:string;status:ApplicationFilter;source:string;followUp:boolean;sort:"newest"|"oldest"}){
 const query=options.query.trim().toLowerCase();
 return items.filter(a=>(options.status==="all"||a.status===options.status)&&(!options.source||a.source===options.source)&&(!options.followUp||needsFollowUp(a))&&(!query||[a.company,a.title,a.description,a.contact,a.contactEmail,a.contactPhone,a.location].some(v=>v.toLowerCase().includes(query)))).sort((a,b)=>options.sort==="newest"?b.appliedDate.localeCompare(a.appliedDate):a.appliedDate.localeCompare(b.appliedDate));
}
export function validContactPhone(value:string){
 const normalized=value.trim().replace(/[\s().-]/g,"");
 return /^\+?[0-9]{5,15}$/.test(normalized)?normalized:"";
}
export function validWebUrl(value:string){
 if(!value.trim())return "";
 try{const url=new URL(value.trim());return ["http:","https:"].includes(url.protocol)?url.href:"";}catch{return "";}
}
export function formatDate(value:string){
 if(!value)return "—";
 const date=new Date(value.length===10?value+"T00:00:00":value);
 return Number.isNaN(date.getTime())?"—":date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
}
