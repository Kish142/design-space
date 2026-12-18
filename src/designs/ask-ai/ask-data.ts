export type Attachment = { id: string; name: string; size: number; type: string };
export type ToolMode = "standard" | "deeper" | "learning" | "brainstorm";
export type ContextItem = "profile" | "skills" | "experience" | "role" | "jd" | "custom";
export type ContextSelection = Partial<Record<ContextItem, string>>;
export type Prompt = {id:string;text:string;projectId?:string};
export type Project = {id:string;name:string;instructions:string;files:Attachment[]};
export type ResponseBlock = {kind:"paragraph";text:string}|{kind:"heading";text:string}|{kind:"table";headers:string[];rows:string[][]}|{kind:"list";items:string[]}|{kind:"code";language:string;text:string}|{kind:"action";text:string;prompt:string};
export type ChatMessage = {id:string;role:"user"|"assistant";text:string;blocks?:ResponseBlock[];versions?:ResponseBlock[][];versionIndex?:number;state?:"done"|"generating"|"error"|"stopped";files?:Attachment[];context?:ContextSelection;projectName?:string;mode?:ToolMode;web?:boolean};
export type Chat = {id:string;title:string;updatedAt:number;projectId?:string;contextProjectId?:string;messages:ChatMessage[]};
export type AskState = {chats:Chat[];projects:Project[];files:Attachment[];prompts:Prompt[]};
export const makeId=()=>crypto.randomUUID();
export const starters=["Review my resume and suggest improvements.","Rewrite my work experience for better impact.","Suggest skills to add based on my experience.","What skills should I learn for a frontend role?"];
export const contextLabels:Record<ContextItem,string>={profile:"Career profile",skills:"Skills",experience:"Experience",role:"Target role",jd:"Job description",custom:"Custom context"};
export const toolLabels:Record<ToolMode,string>={standard:"Standard",deeper:"Think deeper",learning:"Learning mode",brainstorm:"Brainstorm"};
export const previewFile=(file:File):Attachment=>({id:makeId(),name:file.name,size:file.size,type:file.type});
export const formatSize=(bytes:number)=>bytes>=1024*1024?(bytes/(1024*1024)).toFixed(1)+" MB":Math.max(1,Math.round(bytes/1024))+" KB";

function baseDemoResponse(prompt:string,mode:ToolMode):ResponseBlock[]{
 const lower=prompt.toLowerCase();
 if(/code|javascript|typescript|react hook|example function/.test(lower))return [
  {kind:"paragraph",text:"Here's a small illustrative TypeScript example. Adapt the names and behavior to your actual project."},
  {kind:"code",language:"typescript",text:"type Skill = { name: string; level: number };\n\nconst strongestSkills = (skills: Skill[]) =>\n  skills.filter(skill => skill.level >= 4);"},
  {kind:"heading",text:"How to apply it"},
  {kind:"list",items:["Keep the data structure explicit.","Test empty inputs and boundary values.","Explain the trade-offs when discussing this in an interview."]},
  {kind:"action",text:"Practice an interview question",prompt:"Give me an interview question about this example."}
 ];
 if(/resume|experience|achievement/.test(lower))return [
  {kind:"paragraph",text:"A strong resume makes your contribution and its outcome easy to understand. Start by checking each bullet against the following criteria."},
  {kind:"table",headers:["Area","What to improve","Priority"],rows:[["Summary","Focus on the target role and relevant strengths","High"],["Experience","Use action verbs and verified outcomes","High"],["Skills","Prioritize relevant technologies","Medium"]]},
  {kind:"heading",text:"Next steps"},
  {kind:"list",items:["Identify the impact of each contribution.","Use concrete metrics only when you can verify them.","Remove repeated or unrelated details."]},
  {kind:"action",text:"Draft stronger bullet points",prompt:"Help me draft stronger resume bullet points using my actual experience."}
 ];
 return [
  {kind:"paragraph",text:mode==="learning"?"Let's approach this step by step. Start with an achievable goal and practice it in a small project.":mode==="brainstorm"?"Here are several directions you could explore, depending on your interests and available time.":"Here's a practical framework for exploring your next career step. Tailor it to your interests and current experience."},
  {kind:"heading",text:"Suggested plan"},
  {kind:"table",headers:["Focus","Activity","Outcome"],rows:[["Fundamentals","Review core concepts","Identify gaps"],["Practice","Build a small project","Demonstrate your skills"],["Reflection","Review and document your work","Prepare stronger interview examples"]]},
  {kind:"list",items:["Choose one specific target role.","Set a realistic weekly practice goal.","Track your progress and revisit your plan."]},
  {kind:"action",text:"Create a weekly learning plan",prompt:"Create a weekly learning plan for my target role."}
 ];
}
export function demoResponse(prompt:string,mode:ToolMode,version=0):ResponseBlock[]{
 const blocks=baseDemoResponse(prompt,mode);
 if(version===0)return blocks;
 const introductions=["Start with the highest-impact changes, then work through the details in order.","Use this as a practical checklist and adapt each step to your situation.","Consider the following approach and prioritize what is relevant to your goal."];
 return blocks.map((block,index)=>index===0&&block.kind==="paragraph"?{...block,text:introductions[(version-1)%introductions.length]+" "+block.text}:block);
}
export function responseVersions(message:ChatMessage):ResponseBlock[][]{
 return message.versions?.length?message.versions:message.blocks?.length?[message.blocks]:[];
}
export function responseVersionIndex(message:ChatMessage):number{
 const count=responseVersions(message).length;
 return Math.max(0,Math.min(message.versionIndex??count-1,count-1));
}
export function completeResponse(message:ChatMessage,prompt:string,mode:ToolMode):Partial<ChatMessage>{
 const previous=responseVersions(message);
 const blocks=demoResponse(prompt,mode,previous.length);
 return {state:"done",blocks,versions:[...previous,blocks],versionIndex:previous.length};
}
export function initialAskState():AskState{
 const project:Project={id:"portfolio",name:"Frontend Portfolio",instructions:"Focus on accessible frontend projects and clear explanations.",files:[]};
 const other={id:"preparation",name:"Job Preparation",instructions:"",files:[]};
 const third={id:"growth",name:"Career Growth",instructions:"",files:[]};
 const prompts=[{id:"prompt-1",text:starters[0]},{id:"prompt-2",text:starters[3],projectId:"portfolio"}];
 const sample=(id:string,title:string,prompt:string,days:number,projectId?:string):Chat=>({id,title,updatedAt:Date.now()-days*86400000,projectId,contextProjectId:projectId,messages:[{id:id+"-u",role:"user",text:prompt},{id:id+"-a",role:"assistant",text:"",blocks:demoResponse(prompt,"standard"),state:"done"}]});
 return {chats:[sample("chat-1","Frontend learning roadmap",starters[3],0,"portfolio"),sample("chat-2","Improve resume summary",starters[0],1),sample("chat-3","Interview practice plan","Help me prepare for a frontend interview.",2,"preparation")],projects:[project,other,third],files:[],prompts};
}
const storageKey="reskit:ask-ai:design-v1";
export function readAskState():AskState{
 try{const raw=localStorage.getItem(storageKey);if(raw){const state=JSON.parse(raw) as AskState;if(Array.isArray(state.chats)&&Array.isArray(state.projects)&&Array.isArray(state.files)&&Array.isArray(state.prompts))return {...state,chats:state.chats.map(c=>({...c,messages:c.messages.map(m=>m.state==="generating"?{...m,state:"stopped"}:m)}))};}}catch{/* use sample data */}
 return initialAskState();
}
export function saveAskState(state:AskState){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{/* session-only prototype */}}
export function appendMessage(state:AskState,chatId:string,message:ChatMessage){return {...state,chats:state.chats.map(c=>c.id===chatId?{...c,messages:[...c.messages,message],updatedAt:Date.now()}:c)};}
export function patchMessage(state:AskState,chatId:string,messageId:string,patch:Partial<ChatMessage>){return {...state,chats:state.chats.map(c=>c.id===chatId?{...c,messages:c.messages.map(m=>m.id===messageId?{...m,...patch}:m)}:c)};}
