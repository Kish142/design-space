import type { Answer } from "../ask-reskit/ask-answers";
export const documentCategories=["Documents","Images","Spreadsheets","Presentations","Text & code","Other"] as const;
export type DocumentCategory=typeof documentCategories[number];
export type Attachment = { id: string; name: string; size: number; type: string; category?:DocumentCategory; favorite?:boolean; addedAt?:number; folderId?:string };
export type LibraryFolder={id:string;name:string;projectId?:string;pinned?:boolean};
export type LibraryDocument=Attachment & {projectId?:string};
export type ToolMode = "standard" | "deeper" | "learning" | "brainstorm";
export type ContextItem = "profile" | "skills" | "experience" | "role" | "jd" | "custom";
export type ContextSelection = Partial<Record<ContextItem, string>>;
export const promptCategories=["Resume","Interview","Career","General","Learning","Writing","Development"] as const;
export type PromptCategory=typeof promptCategories[number];
export type Prompt = {id:string;text:string;title?:string;category?:PromptCategory;favorite?:boolean;projectId?:string};
export type Project = {id:string;name:string;description?:string;instructions:string;files:Attachment[];pinned?:boolean;archived?:boolean};
export type ResponseBlock = {kind:"paragraph";text:string}|{kind:"heading";text:string}|{kind:"table";headers:string[];rows:string[][]}|{kind:"list";items:string[]}|{kind:"code";language:string;text:string}|{kind:"action";text:string;prompt:string};
export type ChatMessage = {id:string;role:"user"|"assistant";text:string;blocks?:ResponseBlock[];versions?:ResponseBlock[][];versionIndex?:number;state?:"done"|"generating"|"error"|"stopped";files?:Attachment[];context?:ContextSelection;projectName?:string;mode?:ToolMode;web?:boolean;answer?:Answer;ui?:Record<string,string>};
export type AssociationKind = "company"|"job"|"role";
export type ChatAssociation = {kind:AssociationKind;id:string;label:string;detail?:string};
export type HistoryGrouping = "date"|"company"|"job"|"role";
export type Chat = {id:string;title:string;updatedAt:number;projectId?:string;contextProjectId?:string;pinned?:boolean;archived?:boolean;titleManuallyEdited?:boolean;associations?:ChatAssociation[];primaryAssociationKey?:string;dismissedAssociationKeys?:string[];messages:ChatMessage[]};
export type AskState = {chats:Chat[];projects:Project[];files:Attachment[];prompts:Prompt[];folders?:LibraryFolder[]};
export const makeId=()=>crypto.randomUUID();
export const starters=["Review my resume and suggest improvements.","Rewrite my work experience for better impact.","Suggest skills to add based on my experience.","What skills should I learn for a frontend role?"];
export const contextLabels:Record<ContextItem,string>={profile:"Career profile",skills:"Skills",experience:"Experience",role:"Target role",jd:"Job description",custom:"Custom context"};
export const toolLabels:Record<ToolMode,string>={standard:"Standard",deeper:"Think deeper",learning:"Learning mode",brainstorm:"Brainstorm"};
export const previewFile=(file:File):Attachment=>({id:makeId(),name:file.name,size:file.size,type:file.type,addedAt:Date.now()});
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
 const project:Project={id:"portfolio",name:"Frontend Portfolio",description:"Plan, build and improve your frontend portfolio.",instructions:"Focus on accessible frontend projects and clear explanations.",files:[{id:"library-portfolio",name:"Portfolio Requirements.pdf",type:"application/pdf",size:319488,folderId:"folder-work",addedAt:Date.now()-86400000,favorite:true},{id:"library-code",name:"Component Examples.tsx",type:"text/plain",size:18432,folderId:"folder-work",addedAt:Date.now()-172800000}]};
 const other={id:"preparation",name:"Job Preparation",description:"Prepare for technical and behavioral interviews.",instructions:"",files:[]};
 const third={id:"growth",name:"Career Growth",description:"Explore career goals and learning opportunities.",instructions:"",files:[]};
 const prompts:Prompt[]=[{id:"prompt-1",title:"Review my resume",text:starters[0],category:"Resume",favorite:true},{id:"prompt-2",title:"Frontend skills roadmap",text:starters[3],category:"Career",projectId:"portfolio"},{id:"prompt-3",title:"Technical interview preparation",text:"Generate technical interview questions for my target role. Include fundamentals, practical scenarios and follow-up questions.",category:"Interview",favorite:true,projectId:"preparation"},{id:"prompt-4",title:"Improve work experience",text:starters[1],category:"Resume"},{id:"prompt-5",title:"Explain with practical examples",text:"Explain this concept step by step with practical examples and relevant code.",category:"General",projectId:"portfolio"},{id:"prompt-learning",title:"Explain any topic simply",text:"Explain the following topic with simple examples and practical applications.",category:"Learning",favorite:true},{id:"prompt-writing",title:"Review and improve my writing",text:"Improve clarity, tone and structure while preserving meaning.",category:"Writing"}];
 const sample=(id:string,title:string,prompt:string,days:number,projectId?:string):Chat=>({id,title,updatedAt:Date.now()-days*86400000,projectId,contextProjectId:projectId,messages:[{id:id+"-u",role:"user",text:prompt},{id:id+"-a",role:"assistant",text:"",blocks:demoResponse(prompt,"standard"),state:"done"}]});
 const mixed=sample("chat-4","Swiggy interview preparation","What frontend interview questions are asked at Swiggy?",3);
 const followUp="What about Zepto? How should I prepare for its React interview?";
 mixed.messages.push({id:"chat-4-u2",role:"user",text:followUp},{id:"chat-4-a2",role:"assistant",text:"",blocks:demoResponse(followUp,"standard"),state:"done"});
 return {chats:[sample("chat-1","Frontend learning roadmap",starters[3],0,"portfolio"),sample("chat-2","Improve resume summary",starters[0],1),{...sample("chat-3","Interview practice plan","Help me prepare for a frontend interview.",2,"preparation"),pinned:true},sample("project-chat-1","React rendering and performance","Explain React rendering and performance optimization for interviews.",0,"preparation"),sample("project-chat-2","Behavioral interview practice","Help me structure behavioral interview answers using the STAR method.",1,"preparation"),mixed,sample("chat-5","Zepto frontend interview questions","Help me practice Zepto frontend interview questions.",4)].map(seedHistoryAssociations),projects:[project,other,third],files:[{id:"library-resume",name:"Frontend Developer Resume.pdf",type:"application/pdf",size:253952,folderId:"folder-personal",addedAt:Date.now(),favorite:true},{id:"library-notes",name:"Research Notes.docx",type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",size:86016,folderId:"folder-learning",addedAt:Date.now()-7200000},{id:"library-budget",name:"Personal Budget.xlsx",type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",size:43008,folderId:"folder-personal",addedAt:Date.now()-86400000},{id:"library-photo",name:"Workspace Reference.png",type:"image/png",size:512000,addedAt:Date.now()-172800000}],prompts,folders:[{id:"folder-personal",name:"Personal documents"},{id:"folder-learning",name:"Learning resources",pinned:true},{id:"folder-work",name:"Work & projects",projectId:"portfolio"},{id:"folder-research",name:"Research"}]};
}
const storageKey="reskit:ask-ai:design-v1";
export function readAskState():AskState{
 try{const raw=localStorage.getItem(storageKey);if(raw){const state=JSON.parse(raw) as AskState;if(Array.isArray(state.chats)&&Array.isArray(state.projects)&&Array.isArray(state.files)&&Array.isArray(state.prompts))return {...state,chats:state.chats.map(c=>({...seedHistoryAssociations(c),messages:c.messages.map(m=>m.state==="generating"?{...m,state:"stopped"}:m)}))};}}catch{/* use sample data */}
 return initialAskState();
}
export function saveAskState(state:AskState){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{/* session-only prototype */}}
export function appendMessage(state:AskState,chatId:string,message:ChatMessage){return {...state,chats:state.chats.map(c=>c.id===chatId?{...c,messages:[...c.messages,message],updatedAt:Date.now()}:c)};}
export function patchMessage(state:AskState,chatId:string,messageId:string,patch:Partial<ChatMessage>){return {...state,chats:state.chats.map(c=>c.id===chatId?{...c,messages:c.messages.map(m=>m.id===messageId?{...m,...patch}:m)}:c)};}

export type HistoryFilter = "all" | "pinned" | "projects" | "archived";
export type HistoryMatch = {messageId:string;versionIndex?:number;text:string};
export type HistoryEntry = {chat:Chat;topics:string[];titleMatch:boolean;topicMatch:boolean;matches:HistoryMatch[]};
const topicVocabulary=["Zepto","Swiggy","React","JavaScript","TypeScript","Next.js","HTML","CSS","Node.js","Python","SQL","frontend","backend","system design","interview","resume","portfolio","career","salary","negotiation","skills","learning","roadmap","job application","cover letter","accessibility","testing","performance","architecture","leadership","management"];
// Local keyword extraction for the design prototype, not a model-generated classification.
export function chatTopics(chat:Chat):string[]{
 const source=[chat.title,...chat.messages.filter(m=>m.role==="user").map(m=>m.text)].join(" ");
 const normalized=source.toLowerCase();
 const found=topicVocabulary.filter(topic=>{
  const at=normalized.indexOf(topic.toLowerCase());
  return at>=0 && new RegExp("(^|[^a-z0-9])"+topic.toLowerCase().replace(/\./g,"\\.")+"([^a-z0-9]|$)").test(normalized);
 });
 const stop=new Set("what which where when why how can could would should please help give tell show explain review compare improve suggest prepare learn want need about from with into this that have been will your my the and are for not let's start make some more any user questions question".split(" "));
 const extra=source.match(/\b[A-Z][A-Za-z0-9.+-]{2,}\b/g)??[];
 for(const term of extra){if(!stop.has(term.toLowerCase())&&!found.some(t=>t.toLowerCase()===term.toLowerCase()))found.push(term);}
 return [...new Set([...(chat.associations??[]).map(a=>a.label),...found])].slice(0,12);
}
export function historyBlockText(blocks:ResponseBlock[]=[]):string{
 return blocks.map(b=>b.kind==="table"?[...b.headers,...b.rows.flat()].join(" "):b.kind==="list"?b.items.join(" "):b.kind==="action"?b.text+" "+b.prompt:b.text).join("\n");
}
export function searchHistory(chats:Chat[],query:string,filter:HistoryFilter="all"):HistoryEntry[]{
 const q=query.trim().toLowerCase();
 return [...chats].sort((a,b)=>b.updatedAt-a.updatedAt).filter(c=>filter==="archived"?!!c.archived:!c.archived&&(filter==="pinned"?!!c.pinned:filter==="projects"?!!c.projectId:true)).flatMap(chat=>{
  const topics=chatTopics(chat),titleMatch=!!q&&chat.title.toLowerCase().includes(q),topicMatch=!!q&&(topics.some(t=>t.toLowerCase().includes(q))||(chat.associations??[]).some(a=>[a.label,a.detail??"",a.id].some(t=>t.toLowerCase().includes(q))));
  const matches:HistoryMatch[]=[];
  if(q)for(const m of chat.messages){
   if(m.text.toLowerCase().includes(q)){matches.push({messageId:m.id,text:m.text});continue;}
   const versions=responseVersions(m),current=responseVersionIndex(m);
   for(const index of [current,...versions.map((_,i)=>i).filter(i=>i!==current)]){
    const text=historyBlockText(versions[index]);
    if(text.toLowerCase().includes(q)){matches.push({messageId:m.id,versionIndex:index,text});break;}
   }
  }
  return !q||titleMatch||topicMatch||matches.length?[{chat,topics,titleMatch,topicMatch,matches}]:[];
 });
}
export function groupHistory(entries:HistoryEntry[],now=Date.now()):{label:string;entries:HistoryEntry[]}[]{
 const groups=new Map<string,HistoryEntry[]>();
 const day=(time:number)=>{const d=new Date(time);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;};
 for(const entry of entries){
  const c=entry.chat,age=day(now)-day(c.updatedAt);
  const label=c.archived?"Archived":c.pinned?"Pinned":age<=0?"Today":age===1?"Yesterday":age<=7?"Previous 7 days":age<=30?"Previous 30 days":new Date(c.updatedAt).toLocaleDateString("en-GB",{month:"long",year:"numeric"});
  const items=groups.get(label)??[];items.push(entry);groups.set(label,items);
 }
 const order=["Pinned","Today","Yesterday","Previous 7 days","Previous 30 days"];
 const rank=(label:string)=>order.includes(label)?order.indexOf(label):order.length;
 return [...groups].sort(([a],[b])=>rank(a)-rank(b)).map(([label,entries])=>({label,entries}));
}
export function historySnippet(text:string,query:string):{before:string;match:string;after:string}{
 const q=query.trim(),index=text.toLowerCase().indexOf(q.toLowerCase());
 if(!q||index<0)return {before:text.slice(0,110),match:"",after:text.length>110?"…":""};
 const start=Math.max(0,index-38),end=Math.min(text.length,index+q.length+72);
 return {before:(start?"…":"")+text.slice(start,index),match:text.slice(index,index+q.length),after:text.slice(index+q.length,end)+(end<text.length?"…":"")};
}

export const associationLabels:Record<AssociationKind,string>={company:"Company",job:"Job application",role:"Role profile"};
export const groupingLabels:Record<HistoryGrouping,string>={date:"By date",company:"By company",job:"By job application",role:"By role profile"};
export const companyAssociation=(label:string):ChatAssociation=>({kind:"company",id:label.trim().replace(/\s+/g," ").toLowerCase(),label:label.trim().replace(/\s+/g," ")});
export const associationKey=(a:ChatAssociation)=>a.kind+":"+a.id;
export function uniqueAssociations(items:ChatAssociation[]):ChatAssociation[]{
 return [...new Map(items.filter(a=>a.id.trim()&&a.label.trim()).map(a=>[associationKey(a),a])).values()];
}
export function associationPatch(items:ChatAssociation[],primary?:string):Pick<Chat,"associations"|"primaryAssociationKey">{
 const associations=uniqueAssociations(items);
 return {associations,primaryAssociationKey:associations.some(a=>associationKey(a)===primary)?primary:undefined};
}
const frontendRole:ChatAssociation={kind:"role",id:"frontend",label:"Frontend Developer"};
// Seed only the original example conversations, never overwrite saved user choices.
export function seedHistoryAssociations(chat:Chat):Chat{
 if(chat.associations!==undefined)return chat;
 const examples:Record<string,{title:string;items:ChatAssociation[]}>={
  "chat-1":{title:"Frontend learning roadmap",items:[frontendRole]},
  "chat-3":{title:"Interview practice plan",items:[frontendRole]},
  "chat-4":{title:"Swiggy interview preparation",items:[companyAssociation("Swiggy"),companyAssociation("Zepto"),frontendRole]},
  "chat-5":{title:"Zepto frontend interview questions",items:[companyAssociation("Zepto"),frontendRole]},
 };
 const example=examples[chat.id];
 if(!example||chat.title!==example.title)return chat;
 return {...chat,...associationPatch(example.items,associationKey(example.items[0]))};
}
// A discussion may suggest multiple companies or roles, but never infer an application ID.
export function suggestAssociations(chat:Chat,catalog:ChatAssociation[]):ChatAssociation[]{
 const accepted=new Set((chat.associations??[]).map(associationKey)),ignored=new Set(chat.dismissedAssociationKeys??[]);
 const messages=chat.messages.filter(m=>m.role==="user");
 return uniqueAssociations(catalog).filter(a=>{
  if(a.kind==="job"||accepted.has(associationKey(a))||ignored.has(associationKey(a)))return false;
  const escaped=a.label.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const phrase=new RegExp("(^|[^a-z0-9])"+escaped+"([^a-z0-9]|$)");
  return messages.some(m=>phrase.test(m.text.toLowerCase())&&(a.kind==="role"||/interview|prepar|apply|application|job|role|hiring|salary|offer|recruit|company|compare|career|about/i.test(m.text)));
 });
}
export type HistoryGroup={key:string;label:string;detail?:string;entries:HistoryEntry[]};
export function groupHistoryBy(entries:HistoryEntry[],grouping:HistoryGrouping,now=Date.now()):HistoryGroup[]{
 if(grouping==="date"||entries.every(e=>e.chat.archived))return groupHistory(entries,now).map(g=>({...g,key:g.label}));
 const groups=new Map<string,HistoryGroup>();
 for(const entry of entries){
  const links=uniqueAssociations(entry.chat.associations??[]).filter(a=>a.kind===grouping);
  if(!links.length){const key="unlinked";const group=groups.get(key)??{key,label:"Unlinked conversations",entries:[]};group.entries.push(entry);groups.set(key,group);continue;}
  for(const link of links){const key=associationKey(link),group=groups.get(key)??{key,label:link.label,detail:link.kind==="job"?[link.detail,link.id].filter(Boolean).join(" · "):link.detail,entries:[]};group.entries.push(entry);groups.set(key,group);}
 }
 return [...groups.values()].sort((a,b)=>a.key==="unlinked"?1:b.key==="unlinked"?-1:a.label.localeCompare(b.label)||a.key.localeCompare(b.key));
}

// Workspace membership and optional AI context are independent.
export function createConversation(id:string,user:ChatMessage,assistant:ChatMessage,options:{ownerId?:string;contextProjectId?:string;associations?:ChatAssociation[]}={}):Chat{
 const links=options.associations??[];
 return {id,title:user.text.slice(0,64),updatedAt:Date.now(),projectId:options.ownerId,contextProjectId:options.contextProjectId,...associationPatch(links,links[0]?associationKey(links[0]):undefined),messages:[user,assistant]};
}
export function projectHistory(state:AskState,projectId:string,query="",archived=false):HistoryEntry[]{
 return searchHistory(state.chats.filter(c=>c.projectId===projectId),query,archived?"archived":"all");
}
export function removeChatFromProject(state:AskState,chatId:string):AskState{
 return {...state,chats:state.chats.map(c=>c.id===chatId?{...c,projectId:undefined}:c)};
}

export function promptTitle(prompt:Prompt):string{return prompt.title?.trim()||prompt.text.trim().replace(/\s+/g," ").slice(0,65)||"Untitled prompt";}
export function promptCategory(prompt:Prompt):PromptCategory{
 if(prompt.category&&promptCategories.includes(prompt.category))return prompt.category;
 if(/resume|cover letter|work experience/i.test(prompt.text))return "Resume";
 if(/interview/i.test(prompt.text))return "Interview";
 if(/career|roadmap|skills/i.test(prompt.text))return "Career";
 if(/review.*code|programming|debug|software/i.test(prompt.text))return "Development";
 if(/writing|rewrite|grammar|tone/i.test(prompt.text))return "Writing";
 if(/learn|explain|teach|tutorial/i.test(prompt.text))return "Learning";
 return "General";
}
export function filterPrompts(prompts:Prompt[],options:{query?:string;category?:PromptCategory|"All";scope?:string;favorites?:boolean}={}):Prompt[]{
 const query=options.query?.trim().toLowerCase()??"";
 return prompts.filter(p=>(!options.scope||options.scope==="all"||(options.scope==="personal"?!p.projectId:p.projectId===options.scope))&&(!options.category||options.category==="All"||promptCategory(p)===options.category)&&(!options.favorites||p.favorite)&&[promptTitle(p),p.text].some(value=>value.toLowerCase().includes(query)));
}
export function savePrompt(state:AskState,prompt:Prompt):AskState{
 const normalized={...prompt,title:promptTitle(prompt),text:prompt.text.trim(),category:promptCategory(prompt)};
 return {...state,prompts:state.prompts.some(p=>p.id===prompt.id)?state.prompts.map(p=>p.id===prompt.id?normalized:p):[normalized,...state.prompts]};
}
export function appendPromptToDraft(draft:string,prompt:string):string{
 return draft.trim()?draft.trimEnd()+"\n\n"+prompt:prompt;
}

export function documentCategory(file:Attachment):DocumentCategory {
 if(file.category)return file.category;
 const ext=documentType(file);
 if(file.type.startsWith("image/")||["PNG","JPG","JPEG","WEBP","GIF","SVG","HEIC","BMP"].includes(ext))return "Images";
 if(["XLS","XLSX","CSV","TSV","ODS"].includes(ext))return "Spreadsheets";
 if(["PPT","PPTX","ODP","KEY"].includes(ext))return "Presentations";
 if(["TXT","MD","JSON","JS","TS","TSX","JSX","PY","HTML","CSS","XML","YAML","YML","SQL","JAVA","C","CPP","GO","RS","SH","LOG"].includes(ext))return "Text & code";
 if(["PDF","DOC","DOCX","ODT","RTF"].includes(ext))return "Documents";
 return "Other";
}
export function documentType(file:Attachment):string {
 const ext=file.name.match(/\.([a-z0-9]+)$/i)?.[1]?.toUpperCase();
 if(ext)return ext;
 return file.type.split("/").pop()?.toUpperCase()||"FILE";
}
export function libraryDocuments(state:AskState):LibraryDocument[]{
 return [...state.files.map(f=>({...f,projectId:undefined})),...state.projects.flatMap(p=>p.files.map(f=>({...f,projectId:p.id})))];
}
export function filterDocuments(items:LibraryDocument[],options:{query?:string;scope?:string;category?:DocumentCategory|"All"|"Favorites";sort?:"recent"|"name"}={}):LibraryDocument[]{
 const q=options.query?.trim().toLowerCase()??"";
 return items.filter(f=>(!q||[f.name,documentCategory(f),documentType(f)].some(v=>v.toLowerCase().includes(q)))&&(!options.scope||options.scope==="all"||(options.scope==="personal"?!f.projectId:f.projectId===options.scope))&&(!options.category||options.category==="All"||(options.category==="Favorites"?!!f.favorite:documentCategory(f)===options.category))).sort((a,b)=>options.sort==="name"?a.name.localeCompare(b.name):(b.addedAt??0)-(a.addedAt??0));
}
export function removeLibraryDocument(state:AskState,id:string):AskState{
 return {...state,files:state.files.filter(f=>f.id!==id),projects:state.projects.map(p=>({...p,files:p.files.filter(f=>f.id!==id)}))};
}
export function saveLibraryDocument(state:AskState,item:LibraryDocument):AskState{
 if(item.projectId&&!state.projects.some(p=>p.id===item.projectId))return state;
 const {projectId,...file}=item;
 if(file.folderId&&!state.folders?.some(f=>f.id===file.folderId&&f.projectId===projectId))delete file.folderId;
 const next=removeLibraryDocument(state,item.id);
 return projectId?{...next,projects:next.projects.map(p=>p.id===projectId?{...p,files:[file,...p.files]}:p)}:{...next,files:[file,...next.files]};
}
export function attachDocument(items:Attachment[],file:Attachment):Attachment[]{
 return items.some(f=>f.id===file.id)?items:[...items,file];
}

export function saveLibraryFolder(state:AskState,folder:LibraryFolder):AskState{
 if(!folder.name.trim()||(folder.projectId&&!state.projects.some(p=>p.id===folder.projectId)))return state;
 const old=state.folders??[];
 if(old.some(f=>f.id!==folder.id&&f.projectId===folder.projectId&&f.name.toLowerCase()===folder.name.trim().toLowerCase()))return state;
 const normalized={...folder,name:folder.name.trim()};
 const files=libraryDocuments(state).filter(f=>f.folderId===folder.id);
 let next={...state,folders:old.some(f=>f.id===folder.id)?old.map(f=>f.id===folder.id?normalized:f):[normalized,...old]};
 return files.reduce<AskState>((s,f)=>saveLibraryDocument(s,{...f,projectId:folder.projectId}),next);
}
export function removeLibraryFolder(state:AskState,id:string):AskState{
 const files=libraryDocuments(state).filter(f=>f.folderId===id);
 return files.reduce<AskState>((s,f)=>saveLibraryDocument(s,{...f,folderId:undefined}),{...state,folders:(state.folders??[]).filter(f=>f.id!==id)});
}
export function removeProjectPreservingResources(state:AskState,id:string):AskState{
 const project=state.projects.find(p=>p.id===id);
 if(!project)return state;
 const folders=(state.folders??[]).map(f=>f.projectId===id?{...f,projectId:undefined}:f);
 return {...state,projects:state.projects.filter(p=>p.id!==id),folders,files:[...state.files,...project.files],prompts:state.prompts.map(p=>p.projectId===id?{...p,projectId:undefined}:p),chats:state.chats.map(c=>({...c,projectId:c.projectId===id?undefined:c.projectId,contextProjectId:c.contextProjectId===id?undefined:c.contextProjectId}))};
}
export function conversationText(chat:Chat):string{
 return chat.title+"\n\n"+chat.messages.map(m=>{const blocks=m.blocks??[];const content=m.role==="user"?m.text:blocks.map(b=>b.kind==="list"?b.items.join("\n"):b.kind==="table"?[b.headers,...b.rows].map(r=>r.join(" | ")).join("\n"):b.text).join("\n")||m.text;return (m.role==="user"?"User":"ResKit AI")+": "+content}).join("\n\n");
}
