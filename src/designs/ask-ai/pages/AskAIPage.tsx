import { useEffect, useId, useRef, useState } from "react";
import { Archive, ArchiveRestore, Building2, Link2, Pin, PinOff, ArrowRight, AudioLines, Bookmark, Brain, BriefcaseBusiness, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, FilePlus2, FileText, FolderKanban, FolderOpen, Globe, GraduationCap, History, Info, Layers, LayoutGrid, Lightbulb, MessageSquare, Mic, MoreHorizontal, PanelRightClose, PanelRightOpen, Paperclip, Pencil, Plus, RefreshCw, Search, Send, Square, Target, Trash2, UserRound, X } from "lucide-react";
import { readApplications } from "../../job-applications/application-store";
import { readStudioProfiles } from "../../resume-studio/resume-store";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { TextAreaField, TextField } from "../../../design-system/forms/FormControls";
import { appendMessage, associationKey, associationLabels, associationPatch, companyAssociation, groupHistoryBy, groupingLabels, suggestAssociations, uniqueAssociations, historySnippet, searchHistory, contextLabels, completeResponse, formatSize, makeId, patchMessage, previewFile, readAskState, responseVersionIndex, responseVersions, saveAskState, starters, toolLabels } from "../ask-data";
import type { Attachment, Chat, ChatMessage, ChatAssociation, HistoryGrouping, HistoryFilter, HistoryMatch, HistoryEntry, ContextItem, ContextSelection, ResponseBlock, ToolMode } from "../ask-data";
import "./ask-ai.css";

type Panel = "search"|"history"|"projects"|"library"|"prompts"|null;
type Menu = "context"|"project"|"tools"|"resources"|null;
type Modal = {kind:"project";name:string;instructions:string;id?:string}|{kind:"prompt";text:string;projectId?:string}|{kind:"rename";id:string;title:string}|{kind:"delete";id:string;title:string}|{kind:"move";id:string;title:string;projectId?:string}|{kind:"associations";id:string;title:string;items:ChatAssociation[];primary?:string;dismissed:string[]};
const contextOptions=[{id:"profile",icon:UserRound,description:"Use your profile details for relevant guidance."},{id:"skills",icon:Layers,description:"Include your skills and proficiency."},{id:"experience",icon:BriefcaseBusiness,description:"Use your work experience for context."},{id:"role",icon:Target,description:"Focus advice on a specific role."},{id:"jd",icon:FileText,description:"Add a job description for role-specific guidance."},{id:"custom",icon:AiIcon,description:"Include your own notes or requirements."}] as const;
const tools=[{id:"deeper",icon:Brain,description:"Get a more detailed answer."},{id:"learning",icon:GraduationCap,description:"Learn through step-by-step explanations."},{id:"brainstorm",icon:Lightbulb,description:"Explore ideas and creative solutions."}] as const;
const getText=(blocks:ResponseBlock[]=[]):string=>blocks.map(b=>b.kind==="table"?[b.headers.join(" | "),...b.rows.map(r=>r.join(" | "))].join("\n"):b.kind==="list"?b.items.map(i=>"• "+i).join("\n"):b.text).join("\n\n");
const dateLabel=(time:number)=>new Date(time).toDateString()===new Date().toDateString()?"Today":new Date(time).toLocaleDateString("en-GB",{day:"numeric",month:"short"});


// Decorative artwork only: a celestial orbit at the top right and a separate
// family of flowing contours at the bottom left. Unique IDs support multiple previews.
function AskCornerArtwork(){
 const id=useId();
 const sphere=id+"-sphere",orbitFade=id+"-orbit-fade",orbitMask=id+"-orbit-mask",contourFade=id+"-contour-fade",contourMask=id+"-contour-mask",contourStroke=id+"-contour-stroke";
 return <div className="ask-orbital-art" aria-hidden="true">
  <svg className="ask-corner-top" viewBox="0 0 340 260" focusable="false" data-design-id="ask-celestial-orbit">
   <defs>
    <linearGradient id={sphere} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#D5DFEB"/><stop offset=".6" stopColor="#DCD8EE"/><stop offset="1" stopColor="#E4DCEF"/></linearGradient>
    <linearGradient id={orbitFade} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".12" stopColor="#fff" stopOpacity=".15"/><stop offset=".52" stopColor="#fff" stopOpacity=".86"/><stop offset=".86" stopColor="#fff"/></linearGradient>
    <mask id={orbitMask}><rect width="340" height="260" fill={`url(#${orbitFade})`}/></mask>
   </defs>
   <g mask={`url(#${orbitMask})`}>
    <circle cx="325" cy="29" r="102" fill={`url(#${sphere})`}/>
    <g transform="translate(325 29) rotate(-32)">
     {[137,154,171,188,205].map(radius=><ellipse key={radius} rx={radius} ry={radius*.91} stroke="#A4ABC5" strokeWidth=".85" strokeOpacity=".62" fill="none"/>)}
     {[{radius:154,angle:157,size:5.8,color:"#A9B9D0"},{radius:188,angle:129,size:4.5,color:"#AEA8CB"},{radius:205,angle:209,size:3.2,color:"#A5B8B7"}].map(node=><circle key={node.radius} cx={node.radius*Math.cos(node.angle*Math.PI/180)} cy={node.radius*.91*Math.sin(node.angle*Math.PI/180)} r={node.size} fill={node.color} stroke="#F9FAFC" strokeWidth="1.5"/>)}
    </g>
    <ellipse cx="325" cy="29" rx="183" ry="122" transform="rotate(-42 325 29)" stroke="#ABB9CD" strokeWidth=".85" strokeDasharray="3 5" opacity=".65" fill="none"/>
    <ellipse cx="325" cy="29" rx="164" ry="104" transform="rotate(-26 325 29)" stroke="#B9B1CE" strokeWidth=".85" opacity=".6" fill="none"/>
    <path d="M126 115Q128 123 136 125Q128 127 126 135Q124 127 116 125Q124 123 126 115Z" fill="#B5AECF" opacity=".85"/>
    <path d="M263 202Q264 206 268 207Q264 208 263 212Q262 208 258 207Q262 206 263 202Z" fill="#B4C1D3" opacity=".8"/>
   </g>
  </svg>
  <svg className="ask-corner-bottom" viewBox="0 0 330 280" focusable="false" data-design-id="ask-flowing-contours">
   <defs>
    <linearGradient id={contourFade} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#fff"/><stop offset=".42" stopColor="#fff"/><stop offset=".94" stopColor="#fff" stopOpacity="0"/></linearGradient>
    <mask id={contourMask}><rect width="330" height="280" fill={`url(#${contourFade})`}/></mask>
    <linearGradient id={contourStroke} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#95B8A7"/><stop offset="1" stopColor="#A7B9CB"/></linearGradient>
   </defs>
   <g mask={`url(#${contourMask})`}>
    <path d="M-60 70C45 75 102 106 102 171C102 231 157 264 284 280H-60Z" fill="#DDEBE3" opacity=".42"/>
    {Array.from({length:7},(_,n)=><path key={n} d="M-50 75C49 78 105 122 102 171S158 258 300 276" transform={`translate(${n*11} ${n*12})`} stroke={`url(#${contourStroke})`} strokeWidth=".85" strokeOpacity=".68" fill="none"/>)}
    <path d="M-12 31 61 72Q116 102 126 151Q140 219 269 244" fill="none" stroke="#A0B9BD" strokeWidth=".85" strokeDasharray="3 5" opacity=".72"/>
    <circle cx="126" cy="151" r="5.8" fill="#A9C5B8" stroke="#F7FBF8" strokeWidth="1.8"/>
    <circle cx="168.75" cy="208.25" r="4.2" fill="#ADBDCF" stroke="#F7FAF9" strokeWidth="1.4"/>
    <circle cx="244.63" cy="238.57" r="3" fill="#B7BAD0"/>
    <path d="M47 23V37M40 30H54" stroke="#ACBFB8" strokeWidth="1" fill="none"/>
   </g>
  </svg>
 </div>;
}


// Design B: corner-focused artwork with parallel curves that do not cross.
function AskRefinedCornerArtwork(){
 const id=useId();
 const sphere=id+"-sphere",topFade=id+"-top-fade",topMask=id+"-top-mask",topEndFade=id+"-top-end-fade",topEndMask=id+"-top-end-mask",bottomFade=id+"-bottom-fade",bottomMask=id+"-bottom-mask",bottomEndFade=id+"-bottom-end-fade",bottomEndMask=id+"-bottom-end-mask",bottomFill=id+"-bottom-fill";
 return <div className="ask-orbital-art ask-orbital-refined" aria-hidden="true">
  <svg className="ask-corner-top" viewBox="0 0 340 280" focusable="false" data-design-id="ask-refined-celestial-orbit">
   <defs>
    <linearGradient id={sphere} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#C4DEDF"/><stop offset=".55" stopColor="#D2E5E5"/><stop offset="1" stopColor="#E3EFEF"/></linearGradient>
    <linearGradient id={topFade} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".22" stopColor="#fff" stopOpacity=".15"/><stop offset=".67" stopColor="#fff" stopOpacity=".92"/><stop offset="1" stopColor="#fff"/></linearGradient>
    <linearGradient id={topEndFade} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset=".57" stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
    <mask id={topEndMask}><rect width="340" height="280" fill={`url(#${topEndFade})`}/></mask>
    <mask id={topMask}><rect width="340" height="280" fill={`url(#${topFade})`}/></mask>
   </defs>
   <g mask={`url(#${topMask})`}><g mask={`url(#${topEndMask})`}>
    <circle cx="332" cy="9" r="94" fill={`url(#${sphere})`} opacity=".82"/>
    <g transform="translate(332 9) rotate(-28)" fill="none" stroke="#8EB0B4" strokeWidth="1">
     {[126,144,162,180,198].map(radius=><ellipse key={radius} rx={radius} ry={radius*8/9} strokeOpacity={radius===198?.65:1}/>)}
     {[{radius:144,angle:150,size:5,color:"#92B6B8"},{radius:162,angle:135,size:4,color:"#A0C0C2"},{radius:180,angle:180,size:3,color:"#89AAAD"}].map(node=><circle key={node.radius} cx={node.radius*Math.cos(node.angle*Math.PI/180)} cy={node.radius*8/9*Math.sin(node.angle*Math.PI/180)} r={node.size} fill={node.color} stroke="#F6FAFA" strokeWidth="1.5"/>)}
    </g>
   </g></g>
  </svg>
  <svg className="ask-corner-bottom" viewBox="0 0 310 270" focusable="false" data-design-id="ask-refined-flowing-contours">
   <defs>
    <linearGradient id={bottomFade} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff"/><stop offset=".30" stopColor="#fff" stopOpacity=".9"/><stop offset=".68" stopColor="#fff" stopOpacity=".32"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
    <linearGradient id={bottomEndFade} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".26" stopColor="#fff" stopOpacity=".35"/><stop offset=".56" stopColor="#fff"/><stop offset="1" stopColor="#fff"/></linearGradient>
    <mask id={bottomEndMask}><rect width="310" height="270" fill={`url(#${bottomEndFade})`}/></mask>
    <mask id={bottomMask}><rect width="310" height="270" fill={`url(#${bottomFade})`}/></mask>
    <linearGradient id={bottomFill} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#C4DEDF"/><stop offset="1" stopColor="#E3EFEF" stopOpacity=".1"/></linearGradient>
   </defs>
   <g mask={`url(#${bottomMask})`} stroke="#8EB0B4" strokeWidth=".9" fill="none"><g mask={`url(#${bottomEndMask})`}>
    <path d="M0 120C83 120 113 170 159 217Q206 267 340 285H0Z" stroke="none" fill={`url(#${bottomFill})`} opacity=".5"/>
    {Array.from({length:6},(_,n)=><path key={n} d="M-18 77C60 77 92 105 133 159S208 239 340 252" transform={`translate(0 ${n*17})`}/>)}
    <path d="M-18 60C60 60 92 88 133 142S208 222 340 235" stroke="#A5BEC0" strokeDasharray="3 4"/>
    <circle cx="133" cy="193" r="4.7" fill="#92B6B8" stroke="#F6FAFA" strokeWidth="1.5"/>
    <circle cx="133" cy="142" r="3.5" fill="#A0C0C2" stroke="#F8FCF9" strokeWidth="1"/>
   </g></g>
  </svg>
 </div>;
}
function HistoryArtwork(){
 return <svg className="ask-history-art" viewBox="0 0 146 108" aria-hidden="true" focusable="false"><g stroke="#9ABDBB" strokeWidth=".8" opacity=".66" fill="none"><ellipse cx="139" cy="58" rx="61" ry="50"/><ellipse cx="139" cy="58" rx="72" ry="61"/><ellipse cx="139" cy="58" rx="84" ry="72"/></g><g transform="translate(51 17) rotate(-10 45 35)"><rect x="22" y="3" width="62" height="43" rx="7" fill="#B2CECC" fillOpacity=".6" stroke="#86B0AE"/><rect x="12" y="12" width="62" height="43" rx="7" fill="#D4E5E3" stroke="#8EAFAD"/><path d="M4 29Q4 22 11 22H59Q66 22 66 29V53Q66 60 59 60H25L15 68V60H11Q4 60 4 53Z" fill="#EFF8F5" stroke="#749E98"/><path d="M16 35H49M16 43H55M16 51H35" stroke="#6E9B95" strokeWidth="2" strokeLinecap="round" opacity=".7"/><circle cx="65" cy="63" r="16" fill="#F8FBF9" stroke="#88AAA1"/><path d="M65 53V63L71 67" fill="none" stroke="#4E8474" strokeWidth="1.7" strokeLinecap="round"/></g><circle cx="36" cy="79" r="2.5" fill="#9BBCB8"/><path d="M104 10L106 15L111 17L106 19L104 24L102 19L97 17L102 15Z" fill="#92B5B0"/></svg>;
}
function associationIcon(a:ChatAssociation){return a.kind==="company"?Building2:a.kind==="job"?BriefcaseBusiness:UserRound;}
function getAssociationCatalog():ChatAssociation[]{
 const jobs=readApplications(),roles=readStudioProfiles();
 return uniqueAssociations([companyAssociation("Zepto"),companyAssociation("Swiggy"),...jobs.map(j=>companyAssociation(j.company)),...jobs.map(j=>({kind:"job" as const,id:j.id,label:j.title,detail:j.company})),...roles.map(r=>({kind:"role" as const,id:r.id,label:r.name}))]);
}
function readLaunchContext(catalog:ChatAssociation[]):{items:ChatAssociation[];prompt:string}{
 const query=new URLSearchParams(window.location.search),jobId=query.get("job"),roleId=query.get("role");
 if(jobId){const job=readApplications().find(j=>j.id===jobId);if(job)return {items:uniqueAssociations([{kind:"job",id:job.id,label:job.title,detail:job.company},companyAssociation(job.company)]),prompt:`Help me prepare for ${job.title} at ${job.company}.\nJob description: ${job.description||"Not provided"}`};}
 if(roleId){const roleName=query.get("roleName")?.trim();const role=roleName?{kind:"role" as const,id:roleId,label:roleName.slice(0,120)}:catalog.find(a=>a.kind==="role"&&a.id===roleId);if(role)return {items:[role],prompt:`Help me prepare for the ${role.label} role.`};}
 return {items:[],prompt:""};
}
export function AskAIPage({variant="a"}:{variant?:"a"|"b"}){
 const refined=variant==="b";
 const [state,setState]=useState(readAskState);
 const [catalog]=useState(getAssociationCatalog);
 const [launch]=useState(()=>readLaunchContext(catalog));
 const [draftAssociations,setDraftAssociations]=useState<ChatAssociation[]>(launch.items);
 const [associationChoice,setAssociationChoice]=useState("");
 const [companyDraft,setCompanyDraft]=useState("");
 const [active,setActive]=useState<string|null>(null);
 const [projectId,setProjectId]=useState<string|undefined>();
 const [projectView,setProjectView]=useState<string|undefined>();
 const [panel,setPanel]=useState<Panel>(null);
 const [menu,setMenu]=useState<Menu>(null);
 const [input,setInput]=useState(launch.prompt);
 const [context,setContext]=useState<ContextSelection>({});
 const [contextDraft,setContextDraft]=useState<ContextSelection>({});
 const [files,setFiles]=useState<Attachment[]>([]);
 const [mode,setMode]=useState<ToolMode>("standard");
 const [web,setWeb]=useState(false);
 const [editing,setEditing]=useState<string|null>(null);
 const [editText,setEditText]=useState("");
 const [copied,setCopied]=useState<string|null>(null);
 const copyTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [voiceOpen,setVoiceOpen]=useState(false);
 const searchInput=useRef<HTMLInputElement>(null);
 const [simulateError,setSimulateError]=useState(false);
 const [search,setSearch]=useState("");
 const [historyFilter,setHistoryFilter]=useState<HistoryFilter>("all");
 const [historyGrouping,setHistoryGrouping]=useState<HistoryGrouping>("date");
 const [historyMenu,setHistoryMenu]=useState<string|null>(null);
 const [jump,setJump]=useState<{chatId:string;messageId:string}|null>(null);
 const [expandedMatches,setExpandedMatches]=useState<string[]>([]);
 const [projectSearch,setProjectSearch]=useState("");
 const [modal,setModal]=useState<Modal|null>(null);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [pending,setPending]=useState<{chatId:string;messageId:string}|null>(null);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const fileInput=useRef<HTMLInputElement>(null);
 const libraryInput=useRef<HTMLInputElement>(null);
 const projectInput=useRef<HTMLInputElement>(null);
 const composerInput=useRef<HTMLTextAreaElement>(null);
 const scroll=useRef<HTMLDivElement>(null);
 const chat=state.chats.find(c=>c.id===active);
 const project=state.projects.find(p=>p.id===projectId);
 const viewed=state.projects.find(p=>p.id===projectView);
 const messages=chat?.messages??[];
 const hasMessages=messages.length>0;
 useEffect(()=>saveAskState(state),[state]);
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);if(copyTimer.current!==null)clearTimeout(copyTimer.current);},[]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(t);},[notice]);
 useEffect(()=>{if(jump&&jump.chatId===active)return;scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:"smooth"});},[active,messages.length,pending,jump]);
 useEffect(()=>{if(!jump||jump.chatId!==active)return;const target=Array.from(scroll.current?.querySelectorAll<HTMLElement>("[data-message-id]")??[]).find(el=>el.dataset.messageId===jump.messageId);if(target){target.scrollIntoView({block:"center",behavior:"smooth"});target.focus({preventScroll:true});}},[active,jump]);
 useEffect(()=>{if(!historyMenu)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setHistoryMenu(null);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[historyMenu]);
 useEffect(()=>{if(!menu)return;const dismiss=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenu(null);};window.addEventListener("keydown",dismiss);return()=>window.removeEventListener("keydown",dismiss);},[menu]);
 function toggleMenu(next:Menu){if(next==="context"&&menu!=="context")setContextDraft({...context});setMenu(m=>m===next?null:next);}
 function applyContext(){if(Object.entries(contextDraft).some(([id,value])=>["role","jd","custom"].includes(id)&&!value.trim())){setNotice("Enter details for each selected context or remove it.");return;}setContext({...contextDraft});setMenu(null);}
 function showPanel(next:Panel){setPanel(p=>p===next?null:next);setSearch("");setHistoryFilter("all");setHistoryMenu(null);setMenu(null);}
 function startNew(owner?:string){setDraftAssociations([]);setJump(null);setHistoryMenu(null);setEditing(null);setActive(null);setProjectId(owner);setInput("");setFiles([]);setContext({});setMode("standard");setWeb(false);setMenu(null);composerInput.current?.focus();}
 function openChat(item:Chat,match?:HistoryMatch){setDraftAssociations([]);setJump(match?{chatId:item.id,messageId:match.messageId}:null);if(match?.versionIndex!==undefined)setState(s=>patchMessage(s,item.id,match.messageId,{versionIndex:match.versionIndex}));setHistoryMenu(null);setEditing(null);setActive(item.id);setProjectId(item.contextProjectId);setInput("");setFiles([]);setContext({});setMenu(null);if(panel==="search")setPanel(null);}
 function updateHistoryChat(id:string,patch:Partial<Chat>){setState(s=>({...s,chats:s.chats.map(c=>c.id===id?{...c,...patch}:c)}));setHistoryMenu(null);}
 function toggleArchive(c:Chat){if(!c.archived&&pending?.chatId===c.id)stop();updateHistoryChat(c.id,{archived:!c.archived});if(!c.archived&&active===c.id)startNew();setNotice(c.archived?"Conversation restored.":"Conversation archived.");}
 function changeHistoryFilter(filter:HistoryFilter){setHistoryFilter(filter);setHistoryMenu(null);setExpandedMatches([]);}
 function openSearch(){setPanel("search");setSearch("");setHistoryFilter("all");setHistoryMenu(null);setMenu(null);requestAnimationFrame(()=>searchInput.current?.focus());}
 function selectProject(id?:string){setProjectId(id);if(active)setState(s=>({...s,chats:s.chats.map(c=>c.id===active?{...c,contextProjectId:id}:c)}));setMenu(null);}
 function fill(text:string){setInput(text);setMenu(null);composerInput.current?.focus();}
 function generate(chatId:string,messageId:string,prompt:string,requestedMode:ToolMode,fail:boolean){
  setPending({chatId,messageId});timer.current=setTimeout(()=>{setState(s=>{const message=s.chats.find(c=>c.id===chatId)?.messages.find(m=>m.id===messageId);if(!message)return s;return patchMessage(s,chatId,messageId,fail?{state:"error"}:completeResponse(message,prompt,requestedMode));});setPending(null);timer.current=null;},1000);
 }
 function editMessage(message:ChatMessage){if(pending)return;setEditing(message.id);setEditText(message.text);setMenu(null);}
 function cancelEdit(){setEditing(null);setEditText("");}
 function sendEdit(message:ChatMessage){
  const text=editText.trim();if(!text||pending||!chat)return;
  const index=chat.messages.findIndex(m=>m.id===message.id);if(index<0)return;
  const messageId=makeId(),assistant:ChatMessage={id:messageId,role:"assistant",text:"",state:"generating"};
  setState(s=>({...s,chats:s.chats.map(c=>c.id!==chat.id?c:{...c,title:index===0&&!c.titleManuallyEdited?text.slice(0,64):c.title,messages:[...c.messages.slice(0,index),{...message,text},assistant],updatedAt:Date.now()})}));
  setJump(null);cancelEdit();generate(chat.id,messageId,text,message.mode??"standard",simulateError);setSimulateError(false);
 }
 function openAssociations(c:Chat){setHistoryMenu(null);setAssociationChoice("");setCompanyDraft("");openModal({kind:"associations",id:c.id,title:c.title,items:c.associations??[],primary:c.primaryAssociationKey,dismissed:c.dismissedAssociationKeys??[]});}
 function send(){
  const text=input.trim();if(!text||pending||editing)return;
  if(Object.entries(context).some(([id,value])=>["role","jd","custom"].includes(id)&&!value.trim())){setContextDraft({...context});setMenu("context");setNotice("Fill in the selected context or remove it.");return;}
  const chatId=active??makeId(),messageId=makeId();
  const user:ChatMessage={id:makeId(),role:"user",text,files:files.map(f=>({...f})),context:{...context},projectName:project?.name,mode,web};
  const assistant:ChatMessage={id:messageId,role:"assistant",text:"",state:"generating"};
  setState(s=>{if(active)return appendMessage(appendMessage(s,chatId,user),chatId,assistant);return {...s,chats:[{id:chatId,title:text.slice(0,64),updatedAt:Date.now(),projectId:project?.id,contextProjectId:project?.id,...associationPatch(draftAssociations,draftAssociations[0]?associationKey(draftAssociations[0]):undefined),messages:[user,assistant]},...s.chats]};});
  setDraftAssociations([]);setJump(null);setActive(chatId);setInput("");setFiles([]);setMenu(null);generate(chatId,messageId,text,mode,simulateError);setSimulateError(false);
 }
 function stop(){if(!pending)return;if(timer.current!==null)clearTimeout(timer.current);timer.current=null;setState(s=>patchMessage(s,pending.chatId,pending.messageId,{state:"stopped"}));setPending(null);}
 function retry(message:ChatMessage){if(!chat||pending)return;const index=chat.messages.findIndex(m=>m.id===message.id);const question=chat.messages.slice(0,index).reverse().find(m=>m.role==="user");if(!question)return;setState(s=>patchMessage(s,chat.id,message.id,{state:"generating"}));generate(chat.id,message.id,question.text,question.mode??"standard",false);}
 function attach(list:FileList|null,target:"composer"|"library"|"project"){
  if(!list)return;const selected=Array.from(list).filter(f=>f.size>0&&f.size<=10*1024*1024);if(selected.length!==list.length)setNotice("Files must be non-empty and up to 10 MB.");
  const entries=selected.map(previewFile);if(target==="composer")setFiles(prev=>[...prev,...entries]);else if(target==="library")setState(s=>({...s,files:[...s.files,...entries]}));else if(viewed)setState(s=>({...s,projects:s.projects.map(p=>p.id===viewed.id?{...p,files:[...p.files,...entries]}:p)}));
 }
 function openModal(next:Modal){setError("");setMenu(null);setModal(next);}
 function submitModal(){
  if(!modal)return;
  if(modal.kind==="project"){const name=modal.name.trim();if(!name){setError("Enter a project name.");return;}if(state.projects.some(p=>p.id!==modal.id&&p.name.toLowerCase()===name.toLowerCase())){setError("A project with this name already exists.");return;}
   const id=modal.id??makeId();setState(s=>({...s,projects:modal.id?s.projects.map(p=>p.id===id?{...p,name,instructions:modal.instructions}:p):[...s.projects,{id,name,instructions:modal.instructions,files:[]}]}));setProjectView(id);setPanel("projects");if(!modal.id)selectProject(id);
  }else if(modal.kind==="prompt"){const text=modal.text.trim();if(!text){setError("Enter a prompt.");return;}setState(s=>({...s,prompts:[...s.prompts,{id:makeId(),text,projectId:modal.projectId}]}));setNotice("Prompt saved.");
  }else if(modal.kind==="rename"){if(!modal.title.trim()){setError("Enter a chat title.");return;}setState(s=>({...s,chats:s.chats.map(c=>c.id===modal.id?{...c,title:modal.title.trim(),titleManuallyEdited:true}:c)}));}
  else if(modal.kind==="associations"){updateHistoryChat(modal.id,{...associationPatch(modal.items,modal.primary),dismissedAssociationKeys:modal.dismissed});setNotice("Conversation contexts updated.");}
  else if(modal.kind==="move"){updateHistoryChat(modal.id,{projectId:modal.projectId});setNotice(modal.projectId?"Conversation moved to project.":"Conversation moved out of project.");}
  else {if(pending?.chatId===modal.id)stop();setState(s=>({...s,chats:s.chats.filter(c=>c.id!==modal.id)}));if(active===modal.id)startNew();}
  setModal(null);
 }
 async function copy(text:string,key?:string){try{await navigator.clipboard.writeText(text);if(key){setCopied(key);if(copyTimer.current!==null)clearTimeout(copyTimer.current);copyTimer.current=setTimeout(()=>setCopied(null),1800);}else setNotice("Copied to clipboard.");}catch{setNotice("Clipboard unavailable. Select the text to copy.");}}
 function stepVersion(message:ChatMessage,delta:number){if(!chat)return;const versions=responseVersions(message),index=Math.max(0,Math.min(responseVersionIndex(message)+delta,versions.length-1));if(versions.length)setState(s=>patchMessage(s,chat.id,message.id,{versionIndex:index}));}
 function renderFiles(items:Attachment[],onRemove:(id:string)=>void,onAttach?:(f:Attachment)=>void){return items.length?items.map(f=><div className="ask-library-row" key={f.id}><span className="ask-file-icon"><FileText size={17}/></span><span className="ask-row-copy"><strong>{f.name}</strong><small>{formatSize(f.size)} · Preview metadata</small></span>{onAttach&&<button className="ask-icon-btn" title="Attach file reference" aria-label={"Attach "+f.name} onClick={()=>{onAttach(f);setNotice("File reference attached.");}}><Plus size={16}/></button>}<button className="ask-icon-btn" title="Remove file" aria-label={"Remove "+f.name} onClick={()=>onRemove(f.id)}><Trash2 size={15}/></button></div>):<p className="ask-empty-list">No files added yet.</p>;}
 function renderPrompts(projectScope?:string){const items=state.prompts.filter(p=>p.projectId===projectScope);return <>{items.map(p=><div className="ask-library-row" key={p.id}><span className="ask-file-icon"><Bookmark size={16}/></span><button className="ask-row-copy ask-use-prompt" onClick={()=>fill(p.text)}>{p.text}</button><button className="ask-icon-btn" aria-label="Delete saved prompt" title="Delete prompt" onClick={()=>setState(s=>({...s,prompts:s.prompts.filter(item=>item.id!==p.id)}))}><Trash2 size={15}/></button></div>)}{!items.length&&<p className="ask-empty-list">No saved prompts yet.</p>}<button className="ask-outline ask-wide" onClick={()=>openModal({kind:"prompt",text:"",projectId:projectScope})}><Plus size={15}/> Save a prompt</button></>;}
 function renderHighlight(text:string){const parts=historySnippet(text,search);return <>{parts.before}{parts.match&&<mark>{parts.match}</mark>}{parts.after}</>;}
 function renderHistoryEntry(entry:HistoryEntry,searchResults=false,scope="list"){
  const c=entry.chat,owner=state.projects.find(p=>p.id===c.projectId),rowKey=scope+":"+c.id,isOpen=historyMenu===rowKey,expanded=expandedMatches.includes(c.id);
  return <div key={c.id} className="ask-history-item" data-active={c.id===active} data-pinned={!!c.pinned}>
   <div className="ask-history-row" data-active={c.id===active}><button className="ask-history-select" onClick={()=>openChat(c)} title={c.title}><span className="ask-history-icon">{c.pinned?<Pin size={16}/>:<MessageSquare size={16}/>}</span><span><strong>{searchResults&&entry.titleMatch?renderHighlight(c.title):c.title}</strong><small>{dateLabel(c.updatedAt)==="Today"?new Date(c.updatedAt).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}):dateLabel(c.updatedAt)} · {c.messages.length} messages</small>{owner&&<small className="ask-history-project"><FolderOpen size={11}/>{owner.name}</small>}</span></button><button className="ask-history-more" title="Chat actions" aria-label={"Actions for "+c.title} aria-expanded={isOpen} onClick={()=>setHistoryMenu(isOpen?null:rowKey)}><MoreHorizontal size={17}/></button></div>
   {searchResults&&entry.topics.length>0&&<div className="ask-history-topics" title={entry.topics.join(", ")}>{entry.topics.slice(0,4).map(topic=><button key={topic} onClick={()=>{setSearch(topic);setHistoryFilter(c.archived?"archived":"all");setPanel("search");setExpandedMatches([]);setHistoryMenu(null);}}>{topic}</button>)}{entry.topics.length>4&&<span>+{entry.topics.length-4}</span>}</div>}
   {searchResults&&<div className="ask-history-matches"><div className="ask-history-match-label">{entry.titleMatch?"Title match":entry.matches.length?"Content match":"Topic match"}{entry.matches.length>0&&<span> · {entry.matches.length} matching {entry.matches.length===1?"message":"messages"}</span>}</div>{entry.matches.slice(0,expanded?undefined:2).map(match=><button className="ask-history-match" key={match.messageId} onClick={()=>openChat(c,match)}><span>{renderHighlight(match.text)}</span><ArrowRight size={13}/></button>)}{entry.matches.length>2&&<button className="ask-history-expand" onClick={()=>setExpandedMatches(v=>expanded?v.filter(id=>id!==c.id):[...v,c.id])}>{expanded?"Show fewer":"Show all "+entry.matches.length+" matches"}</button>}</div>}
   {isOpen&&<div className="ask-history-actions"><button onClick={()=>updateHistoryChat(c.id,{pinned:!c.pinned})}>{c.pinned?<PinOff size={15}/>:<Pin size={15}/>} {c.pinned?"Unpin":"Pin conversation"}</button><button onClick={()=>{setHistoryMenu(null);openModal({kind:"rename",id:c.id,title:c.title});}}><Pencil size={15}/> Rename</button><button onClick={()=>{setHistoryMenu(null);openModal({kind:"move",id:c.id,title:c.title,projectId:c.projectId});}}><FolderOpen size={15}/> Move to project</button><button onClick={()=>openAssociations(c)}><Link2 size={15}/> Manage contexts</button><button onClick={()=>toggleArchive(c)}>{c.archived?<ArchiveRestore size={15}/>:<Archive size={15}/>} {c.archived?"Restore conversation":"Archive"}</button><button onClick={()=>{setHistoryMenu(null);openModal({kind:"delete",id:c.id,title:c.title});}}><Trash2 size={15}/> Delete</button></div>}
  </div>;
 }
 function renderChats(items:Chat[]){const entries=searchHistory(items,"");return entries.length?entries.map(entry=>renderHistoryEntry(entry)):<p className="ask-empty-list">No conversations yet.</p>;}
 function renderBlock(b:ResponseBlock,i:number){switch(b.kind){case "paragraph":return <p key={i}>{b.text}</p>;case "heading":return <h3 key={i}>{b.text}</h3>;case "list":return <ul key={i}>{b.items.map((v,k)=><li key={k}>{v}</li>)}</ul>;case "table":return <div className="ask-table-wrap" key={i}><table><thead><tr>{b.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{b.rows.map((r,k)=><tr key={k}>{r.map((v,n)=><td key={n}>{v}</td>)}</tr>)}</tbody></table></div>;case "code":return <div className="ask-code" key={i}><div><span>{b.language}</span><button onClick={()=>copy(b.text)}><Copy size={13}/> Copy</button></div><pre><code>{b.text}</code></pre></div>;case "action":return <button key={i} className="ask-action" onClick={()=>fill(b.prompt)}><AiIcon size={17}/>{b.text}<ArrowRight size={15}/></button>;}}
 const sorted=[...state.chats].sort((a,b)=>b.updatedAt-a.updatedAt);
 const historyEntries=searchHistory(state.chats,search,historyFilter);
 const isHistory=panel==="history"||panel==="search";
 const historyGroups=groupHistoryBy(historyEntries,panel==="search"?"date":historyGrouping);
 const activeSuggestions=chat?suggestAssociations(chat,catalog):[];
 const modalChat=modal?.kind==="associations"?state.chats.find(c=>c.id===modal.id):undefined;
 const modalSuggestions=modal?.kind==="associations"&&modalChat?suggestAssociations({...modalChat,associations:modal.items,dismissedAssociationKeys:modal.dismissed},catalog):[];
 const panelTitle=panel==="search"?"Search conversations":panel==="history"?"Chat history":panel==="projects"?"Projects":panel==="library"?"Library":"Saved prompts";
 return <ApplicationLayout activeItem="ask-reskit" designVariant="c"><div className="ask-page" data-design-id="ask-ai" data-ask-variant={variant}>
  {refined?<header className="ask-page-heading ask-signature-heading"><span className="ask-signature-logo"><AiIcon size={27}/></span><div className="ask-signature-content"><div className="ask-signature-title-row"><h1>Ask AI</h1><span className="ask-signature-powered"><AiIcon size={13}/> Powered by ResKit AI</span></div><p>Your AI workspace for answers, ideas and personalized career guidance.</p></div></header>:<header className="ask-page-heading"><div><h1><AiIcon size={27}/> Ask AI </h1><p>Your personal space for ideas, career guidance and professional growth.</p></div><span className="ask-demo">Design preview</span></header>}
  <div className="ask-workspace">
   <section className="ask-main" data-design-id="ask-chat" data-welcome={!hasMessages}>
    {!hasMessages&&(refined?<AskRefinedCornerArtwork/>:<AskCornerArtwork/>)}
    <div className="ask-chat-heading"><div><strong><MessageSquare size={15}/>{hasMessages?chat?.title:"New conversation"}</strong>{chat?.projectId&&<small><FolderOpen size={13}/>{state.projects.find(p=>p.id===chat.projectId)?.name}</small>}</div><div className="ask-chat-heading-actions">{chat&&<button className="ask-chat-context-manage" title="Manage conversation contexts" onClick={()=>openAssociations(chat)}><Link2 size={14}/><span>Contexts</span>{activeSuggestions.length>0&&<i>{activeSuggestions.length}</i>}</button>}<span className="ask-ai-status"><span/> ResKit AI</span></div></div>
    <div className={"ask-chat-body "+(!hasMessages?"ask-welcome-body":"")} ref={scroll}>
     {!hasMessages?<div className="ask-welcome"><div className="ask-welcome-icon"><AiIcon size={40}/></div><h2>Your next idea<br/><span>starts here.</span></h2><p>{refined?"Explore ideas, get clear explanations, and find personalized guidance for your career, skills, or everyday questions.":"Ask anything, bring your context, and explore what’s possible."}</p></div>:<div className="ask-messages">{messages.map(m=><article key={m.id} tabIndex={-1} data-message-id={m.id} data-history-target={jump?.chatId===active&&jump?.messageId===m.id} className={"ask-message "+m.role}>
      {m.role==="user"?<div className="ask-user-group" data-editing={editing===m.id}>
       {editing===m.id?<div className="ask-inline-edit"><textarea autoFocus aria-label="Edit message" value={editText} onChange={e=>setEditText(e.target.value)} onKeyDown={e=>{if(e.key==="Escape")cancelEdit();if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();sendEdit(m);}}}/><div className="ask-inline-edit-footer"><small>Sending replaces subsequent replies.</small><button className="ask-outline" onClick={cancelEdit}><X size={15}/> Cancel</button><button className="ask-primary" onClick={()=>sendEdit(m)} disabled={!editText.trim()||!!pending}><Send size={15}/> Send</button></div></div>:<><div className="ask-user-bubble">{m.projectName&&<span className="ask-message-context"><FolderOpen size={12}/>{m.projectName}</span>}<p>{m.text}</p>{m.files?.map(f=><span className="ask-message-context" key={f.id}><Paperclip size={13}/>{f.name}</span>)}{Object.keys(m.context??{}).length>0&&<small>Context: {Object.keys(m.context??{}).map(id=>contextLabels[id as ContextItem]).join(", ")}</small>}</div><div className="ask-message-actions ask-user-actions"><button className="ask-icon-btn" aria-pressed={state.prompts.some(p=>p.text===m.text&&p.projectId===chat?.projectId)} data-tooltip="Save prompt" aria-label="Save prompt" onClick={()=>{if(state.prompts.some(p=>p.text===m.text&&p.projectId===chat?.projectId))setNotice("This prompt is already saved.");else openModal({kind:"prompt",text:m.text,projectId:chat?.projectId});}}><Bookmark size={15}/></button><button className="ask-icon-btn" data-copied={copied===m.id} data-tooltip={copied===m.id?"Copied":"Copy message"} aria-label={copied===m.id?"Copied":"Copy message"} onClick={()=>copy(m.text,m.id)}>{copied===m.id?<Check size={15}/>:<Copy size={15}/>}</button><button className="ask-icon-btn" data-tooltip="Edit message" aria-label="Edit message" disabled={!!pending} onClick={()=>editMessage(m)}><Pencil size={15}/></button></div></>}
      </div>:<div className="ask-answer"><div className="ask-answer-name"><span className="ask-ai-avatar"><AiIcon size={21}/></span>ResKit AI <small>Demo response</small></div>
       {m.state==="generating"&&<div className="ask-generating ask-answer-state" role="status"><i/><i/><i/> Generating response…</div>}
       {(m.state==="error"||m.state==="stopped")&&<div className="ask-response-error ask-answer-state" role="status"><strong>{m.state==="error"?"Couldn't generate a response":"Response stopped"}</strong><p>{m.state==="error"?"Try generating the response again.":"You can regenerate whenever you're ready."}</p><button className="ask-outline" onClick={()=>retry(m)} disabled={!!pending||!!editing}><RefreshCw size={15}/> Try again</button></div>}
       {responseVersions(m).length>0&&<><div className="ask-answer-content">{responseVersions(m)[responseVersionIndex(m)]?.map(renderBlock)}</div><div className="ask-message-actions ask-ai-actions"><button className="ask-icon-btn" aria-label="Regenerate response" data-tooltip="Regenerate response" onClick={()=>retry(m)} disabled={!!pending||!!editing}><RefreshCw size={15}/></button><button className="ask-icon-btn" data-copied={copied===m.id} aria-label={copied===m.id?"Copied":"Copy response"} data-tooltip={copied===m.id?"Copied":"Copy response"} onClick={()=>copy(getText(responseVersions(m)[responseVersionIndex(m)]),m.id)}>{copied===m.id?<Check size={15}/>:<Copy size={15}/>}</button><div className="ask-version-nav"><button className="ask-icon-btn" data-tooltip="Previous response" aria-label="Previous response" disabled={responseVersionIndex(m)===0} onClick={()=>stepVersion(m,-1)}><ChevronLeft size={15}/></button><span aria-live="polite">{responseVersionIndex(m)+1} / {responseVersions(m).length}</span><button className="ask-icon-btn" data-tooltip="Next response" aria-label="Next response" disabled={responseVersionIndex(m)>=responseVersions(m).length-1} onClick={()=>stepVersion(m,1)}><ChevronRight size={15}/></button></div></div></>}
      </div>}
     </article>)}</div>}
    </div>
    <div className={"ask-composer-region "+(!hasMessages?"ask-composer-welcome":"")}>
     {notice&&<div className="ask-notice" role="status">{notice}</div>}{draftAssociations.length>0&&<div className="ask-launch-context"><Link2 size={14}/><span>{draftAssociations.map(a=>a.label).join(" · ")}</span><button type="button" aria-label="Clear linked contexts" onClick={()=>setDraftAssociations([])}><X size={14}/></button></div>}
     <p className="ask-footnote"><Info size={13}/> ResKit can make mistakes. Please double-check important information.</p>
     <div className="ask-composer" data-design-id="ask-composer">
      <div className="ask-composer-top">
       <div className="ask-menu-anchor"><button className="ask-outline ask-select-button ask-context-trigger" aria-expanded={menu==="context"} onClick={()=>toggleMenu("context")}><span className="ask-selector-icon"><FilePlus2 size={17}/></span><span className="ask-selector-label"><strong>Add context</strong><small>{Object.keys(context).length?Object.keys(context).length+" selected":"Optional · personalize answers"}</small></span><ChevronDown size={14}/></button>
        {menu==="context"&&<div className="ask-popover ask-context-menu"><div className="ask-selector-header"><span className="ask-selector-icon"><FilePlus2 size={20}/></span><span><strong>Add context</strong><small>Choose what ResKit AI should know.</small></span><button className="ask-icon-btn" aria-label="Close context selector" onClick={()=>setMenu(null)}><X size={16}/></button></div><div className="ask-selector-body">{contextOptions.map(({id,icon:Icon,description},index)=><div key={id}>{(index===0||index===3)&&<div className="ask-selector-group">{index===0?"From your career profile":"Additional context"}</div>}<div className="ask-context-option" data-selected={id in contextDraft}><label><span className="ask-context-icon" data-context={id}><Icon size={17}/></span><span><strong>{contextLabels[id]}</strong><small>{description}</small></span><input type="checkbox" checked={id in contextDraft} onChange={e=>setContextDraft(prev=>{const next={...prev};if(e.target.checked)next[id]=["role","jd","custom"].includes(id)?"":"Included";else delete next[id];return next;})}/></label>{id in contextDraft&&["role","jd","custom"].includes(id)&&<textarea rows={id==="role"?1:3} aria-label={contextLabels[id]} placeholder={id==="role"?"e.g. Frontend developer":"Add your context…"} value={contextDraft[id]} onChange={e=>setContextDraft(c=>({...c,[id]:e.target.value}))}/>}</div></div>)}</div><div className="ask-selector-footer"><small>{Object.keys(contextDraft).length} selected</small><span/><button className="ask-outline" onClick={()=>setContextDraft({})}>Clear</button><button className="ask-primary" onClick={applyContext}>Apply context</button></div></div>}
       </div>
       <div className="ask-menu-anchor ask-project-anchor"><button className="ask-outline ask-select-button ask-project-trigger" aria-expanded={menu==="project"} onClick={()=>{setProjectSearch("");toggleMenu("project");}}><span className="ask-selector-icon"><FolderKanban size={17}/></span><span className="ask-selector-label"><strong>{project?.name??"Choose project"}</strong><small>{project?"Project context selected":"Optional workspace"}</small></span><ChevronDown size={14}/></button>
        {menu==="project"&&<div className="ask-popover ask-project-menu"><div className="ask-selector-header"><span className="ask-selector-icon"><FolderKanban size={20}/></span><span><strong>Project workspace</strong><small>Associate context with this conversation.</small></span><button className="ask-icon-btn" aria-label="Close project selector" onClick={()=>setMenu(null)}><X size={16}/></button></div><div className="ask-selector-body"><label className="ask-search"><Search size={16}/><input placeholder="Search projects…" value={projectSearch} onChange={e=>setProjectSearch(e.target.value)}/></label><div className="ask-selector-group">General</div><button className="ask-project-option ask-project-choice" data-active={!project} onClick={()=>selectProject(undefined)}><span className="ask-project-icon ask-no-project"><MessageSquare size={17}/></span><span><strong>No project</strong><small>Keep this chat independent.</small></span><span className="ask-tool-radio">{!project&&<Check size={12}/>}</span></button><div className="ask-selector-group">Your projects</div>{state.projects.filter(p=>p.name.toLowerCase().includes(projectSearch.toLowerCase())).map((p,index)=><button className="ask-project-option ask-project-choice" key={p.id} data-active={p.id===projectId} onClick={()=>selectProject(p.id)}><span className="ask-project-icon" data-palette={index%3}><FolderOpen size={18}/></span><span><strong>{p.name}</strong><small>{state.chats.filter(c=>c.projectId===p.id).length} chats · {p.files.length} files</small></span><span className="ask-tool-radio">{p.id===projectId&&<Check size={12}/>}</span></button>)}{!state.projects.some(p=>p.name.toLowerCase().includes(projectSearch.toLowerCase()))&&<p className="ask-empty-list">No matching projects.</p>}</div><div className="ask-selector-footer"><button className="ask-primary ask-wide" onClick={()=>openModal({kind:"project",name:"",instructions:""})}><Plus size={16}/> Create new project</button></div></div>}
       </div>
      </div>
      {(files.length>0||Object.keys(context).length>0)&&<div className="ask-attachment-chips">{Object.keys(context).map(id=><span className="ask-chip" key={id}>{contextLabels[id as ContextItem]}<button aria-label={"Remove "+contextLabels[id as ContextItem]} onClick={()=>setContext(v=>{const next={...v};delete next[id as ContextItem];return next;})}><X size={13}/></button></span>)}{files.map(f=><span className="ask-chip" key={f.id}><FileText size={13}/>{f.name}<button aria-label={"Remove "+f.name} onClick={()=>setFiles(v=>v.filter(x=>x.id!==f.id))}><X size={13}/></button></span>)}</div>}
      <textarea ref={composerInput} rows={2} aria-label="Ask ResKit" placeholder="Ask anything, or explore a new career direction…" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send();}}}/>
      <div className="ask-composer-actions"><div className="ask-composer-left"><input type="file" multiple hidden ref={fileInput} onChange={e=>{attach(e.target.files,"composer");e.target.value="";}}/><button className="ask-icon-btn" title="Upload files" aria-label="Upload files" onClick={()=>fileInput.current?.click()}><Paperclip size={21}/></button><button className="ask-icon-btn" title="Web search (preview toggle)" aria-label="Toggle web search" aria-pressed={web} onClick={()=>{setWeb(v=>!v);if(!web)setNotice("Web search selected for preview; no live search is performed.");}}><Globe size={20}/></button>
      <div className="ask-menu-anchor"><button className="ask-tools-button" aria-expanded={menu==="tools"} onClick={()=>toggleMenu("tools")}><AiIcon size={17}/>{mode==="standard"?"AI Tools":toolLabels[mode]}<ChevronDown size={15}/></button>{menu==="tools"&&<div className="ask-popover ask-tools-menu"><div className="ask-popover-head"><strong><AiIcon size={17}/> AI Tools</strong><button className="ask-icon-btn" title="Reset tools" aria-label="Reset tools" onClick={()=>{setMode("standard");setMenu(null);}}><X size={15}/></button></div>{tools.map(({id,icon:Icon,description})=><button className="ask-project-option ask-tool-option" data-tool={id} data-active={mode===id} key={id} onClick={()=>{setMode(mode===id?"standard":id);setMenu(null);}}><span className="ask-tool-icon"><Icon size={19}/></span><span><strong>{toolLabels[id]}</strong><small>{description}</small></span><span className="ask-tool-radio">{mode===id&&<Check size={12}/>}</span></button>)}<label className="ask-test-toggle"><input type="checkbox" checked={simulateError} onChange={e=>setSimulateError(e.target.checked)}/> Simulate next response error</label></div>}</div>
      </div><div className="ask-composer-right"><button className="ask-icon-btn ask-dictate" data-tooltip="Dictate message" aria-label="Dictate message" onClick={()=>setNotice("Dictation is not connected in this design preview.")}><Mic size={19}/></button><button className="ask-voice-button" data-tooltip="Start voice conversation" aria-label="Start voice conversation" onClick={()=>setVoiceOpen(true)}><AudioLines size={18}/><span>Voice</span></button>{pending?<button className="ask-send" aria-label="Stop generation" title="Stop generation" onClick={stop}><Square size={17} fill="currentColor"/></button>:<button className="ask-send" aria-label="Send message" title="Send message" disabled={!input.trim()||!!editing} onClick={send}><Send size={20}/></button>}</div></div>
     </div>
     {!hasMessages&&<div className="ask-starters"><h3>{refined?"Try a ready-made question or start your own":"Try asking"}</h3><div className="ask-starter-grid">{starters.map(prompt=><button key={prompt} onClick={()=>fill(prompt)}>{prompt}</button>)}</div></div>}
    </div>
   </section>
   {panel&&<aside className={"ask-panel"+(isHistory?" ask-history-panel":"")} data-design-id="ask-history-sidebar" data-history-mode={isHistory?panel:undefined}><div className="ask-panel-header">{panel==="history"&&<HistoryArtwork/>}{isHistory?<div className="ask-history-heading"><span className="ask-history-header-icon">{panel==="search"?<Search size={21}/>:<History size={21}/>}</span><span><h2>{panelTitle}</h2><small>{panel==="search"?"Find a topic or message":"Pick up where you left off"}</small></span></div>:<h2>{panelTitle}</h2>}<button className="ask-icon-btn" title="Close sidebar" aria-label="Close sidebar" onClick={()=>setPanel(null)}><PanelRightClose size={19}/></button></div><div className="ask-panel-body">
    {isHistory&&<><div className="ask-history-controls"><label className="ask-search"><Search size={16}/><input ref={searchInput} aria-label="Search titles, topics and messages" placeholder="Search conversations…" value={search} onChange={e=>{setSearch(e.target.value);setExpandedMatches([]);setHistoryMenu(null);}}/>{search&&<button type="button" className="ask-history-clear" aria-label="Clear search" onClick={()=>{setSearch("");setExpandedMatches([]);setHistoryMenu(null);searchInput.current?.focus();}}><X size={14}/></button>}</label>{panel==="history"&&<label className="ask-history-group-control"><span>Group by</span><select aria-label="Group history by" value={historyGrouping} onChange={e=>{setHistoryGrouping(e.target.value as HistoryGrouping);setHistoryMenu(null);}} disabled={historyFilter==="archived"}>{Object.entries(groupingLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>}</div>
     <div className="ask-history-list">{search.trim()&&<div className="ask-history-group-title">{historyEntries.length} matching {historyEntries.length===1?"conversation":"conversations"}</div>}{search.trim()&&panel==="search"?historyEntries.map(entry=>renderHistoryEntry(entry,true)):historyGroups.map(group=><section key={group.key} className="ask-history-group"><div className="ask-history-group-title"><span>{group.label}{group.detail&&<small>{group.detail}</small>}</span>{group.label==="Pinned"&&<Pin size={12}/>}<span className="ask-history-group-count">{group.entries.length}</span></div>{group.entries.map(entry=>renderHistoryEntry(entry,!!search.trim(),group.key))}</section>)}{!historyEntries.length&&<div className="ask-history-empty"><Search size={23}/><strong>{search.trim()?"No matching conversations":historyFilter==="archived"?"No archived chats":"No conversations here"}</strong><small>{search.trim()?"Try a different title, topic or keyword.":"Your conversations will appear here."}</small></div>}</div></>}
    {panel==="projects"&&(!viewed?<><button className="ask-primary ask-wide" onClick={()=>openModal({kind:"project",name:"",instructions:""})}><Plus size={17}/> New project</button>{state.projects.map(p=><button className="ask-project-option" key={p.id} onClick={()=>setProjectView(p.id)}><FolderOpen size={18}/><span><strong>{p.name}</strong><small>{state.chats.filter(c=>c.projectId===p.id).length} chats · {p.files.length} files</small></span><ArrowRight size={15}/></button>)}</>:<><button className="ask-outline ask-wide" onClick={()=>setProjectView(undefined)}>All projects</button><div className="ask-project-detail"><span className="ask-file-icon"><FolderOpen size={23}/></span><h3>{viewed.name}</h3><button className="ask-outline ask-wide" onClick={()=>startNew(viewed.id)}><Plus size={16}/> New project chat</button><button className="ask-outline ask-wide" onClick={()=>selectProject(viewed.id)}><Check size={15}/> Use as chat context</button></div><div className="ask-panel-label">Project instructions <button onClick={()=>openModal({kind:"project",id:viewed.id,name:viewed.name,instructions:viewed.instructions})}>Edit</button></div><p className="ask-instructions">{viewed.instructions||"No instructions added."}</p><div className="ask-panel-label">Project chats</div>{renderChats(sorted.filter(c=>c.projectId===viewed.id))}<div className="ask-panel-label">Project files <button onClick={()=>projectInput.current?.click()}>Upload</button></div><input type="file" multiple hidden ref={projectInput} onChange={e=>{attach(e.target.files,"project");e.target.value="";}}/>{renderFiles(viewed.files,id=>setState(s=>({...s,projects:s.projects.map(p=>p.id===viewed.id?{...p,files:p.files.filter(f=>f.id!==id)}:p)})),f=>setFiles(v=>[...v,{...f,id:makeId()}]))}<div className="ask-panel-label">Saved prompts</div>{renderPrompts(viewed.id)}</>)}
    {panel==="library"&&<><input type="file" multiple hidden ref={libraryInput} onChange={e=>{attach(e.target.files,"library");e.target.value="";}}/><button className="ask-primary ask-wide" onClick={()=>libraryInput.current?.click()}><Plus size={16}/> Upload files</button><div className="ask-panel-label">Saved files</div>{renderFiles(state.files,id=>setState(s=>({...s,files:s.files.filter(f=>f.id!==id)})),f=>setFiles(v=>[...v,{...f,id:makeId()}]))}<p className="ask-instructions">Only file names and sizes are stored in this design preview.</p></>}
    {panel==="prompts"&&renderPrompts()}
   </div>{isHistory&&<div className="ask-history-footer"><button aria-pressed={historyFilter==="archived"} onClick={()=>changeHistoryFilter(historyFilter==="archived"?"all":"archived")}><Archive size={16}/>{historyFilter==="archived"?"Back to all chats":"Archived chats"}<span>{state.chats.filter(c=>c.archived).length}</span><ChevronRight size={15}/></button></div>}</aside>}
   <nav className="ask-rail" aria-label="Ask AI workspace tools"><span className="ask-rail-logo"><AiIcon size={31}/></span><button className="ask-new-chat" data-tooltip="New chat" aria-label="New conversation" onClick={()=>startNew()}><Plus size={23}/></button><button data-tooltip="Search conversations" aria-label="Search chats" aria-pressed={panel==="search"} onClick={openSearch}><Search size={21}/></button><button data-tooltip="Chat history" aria-label="Chat history" aria-pressed={panel==="history"} onClick={()=>showPanel("history")}><History size={22}/></button><button data-tooltip="Projects" aria-label="Projects" aria-pressed={panel==="projects"} onClick={()=>showPanel("projects")}><Layers size={22}/></button><div className="ask-rail-resource"><button data-tooltip="More options" aria-label="More options" aria-expanded={menu==="resources"} onClick={()=>toggleMenu("resources")}><LayoutGrid size={20}/></button>{menu==="resources"&&<div className="ask-popover ask-resources-menu"><button onClick={()=>showPanel("library")}><FolderOpen size={18}/> Library</button><button onClick={()=>showPanel("prompts")}><Bookmark size={18}/> Prompts</button></div>}</div><span className="ask-rail-spacer"/><button data-tooltip="Voice conversation" aria-label="Voice conversation" onClick={()=>setVoiceOpen(true)}><AudioLines size={21}/></button><button data-tooltip={panel?"Collapse sidebar":"Expand history"} aria-label={panel?"Collapse sidebar":"Expand history"} onClick={()=>{if(panel)setPanel(null);else showPanel("history");}}>{panel?<PanelRightClose size={21}/>:<PanelRightOpen size={21}/>}</button></nav>
  </div>
  {voiceOpen&&<FormDialog title="Voice with ResKit AI" description="Voice conversations are not connected in this design preview." submitLabel="Return to chat" onSubmit={()=>setVoiceOpen(false)} onCancel={()=>setVoiceOpen(false)}><div className="ask-voice-orb"><AudioLines size={39}/></div></FormDialog>}
  {modal&&<FormDialog title={modal.kind==="project"?modal.id?"Edit project":"Create project":modal.kind==="prompt"?"Save prompt":modal.kind==="rename"?"Rename conversation":modal.kind==="move"?"Move conversation":modal.kind==="associations"?"Manage conversation contexts":"Delete conversation"} description={modal.kind==="project"?"Manage project-specific instructions, chats, files and prompts.":modal.kind==="prompt"?"Save a reusable prompt for later.":modal.kind==="delete"?"This conversation will be removed from your history.":modal.kind==="move"?"Change where this chat is organized. Its selected AI context will not change.":modal.kind==="associations"?"Organize this conversation without moving it or sharing messages with other chats.":undefined} submitLabel={modal.kind==="move"?"Move conversation":modal.kind==="delete"?"Delete":modal.kind==="project"&&!modal.id?"Create project":"Save"} onSubmit={submitModal} onCancel={()=>setModal(null)}>
   {modal.kind==="project"&&<><TextField label="Project name" required value={modal.name} onChange={e=>setModal({...modal,name:e.target.value})}/><TextAreaField label="Project instructions" optional rows={4} value={modal.instructions} onChange={e=>setModal({...modal,instructions:e.target.value})} help="Provide the background, goals or preferences for this workspace."/></>}
   {modal.kind==="prompt"&&<TextAreaField label="Prompt" required rows={4} value={modal.text} onChange={e=>setModal({...modal,text:e.target.value})}/>}
   {modal.kind==="rename"&&<TextField label="Conversation title" required value={modal.title} onChange={e=>setModal({...modal,title:e.target.value})}/>}
   {modal.kind==="associations"&&<div className="ask-association-editor">
    <p className="ask-association-title">{modal.title}</p>
    <div className="ask-association-section"><h3>Linked contexts</h3>{modal.items.length===0&&<p className="ask-empty-list">No contexts linked. Choose one below or keep this chat independent.</p>}{modal.items.map(a=>{const Icon=associationIcon(a),key=associationKey(a);return <div className="ask-association-row" key={key} data-kind={a.kind}><span className="ask-association-icon"><Icon size={17}/></span><span className="ask-association-copy"><strong>{a.label}</strong><small>{associationLabels[a.kind]}{a.detail?" · "+a.detail:""}</small></span><label className="ask-association-primary" title="Set as primary context"><input type="radio" name="primary-context" checked={modal.primary===key} onChange={()=>setModal({...modal,primary:key})}/>Primary</label><button type="button" className="ask-icon-btn" title="Remove association" aria-label={"Remove "+a.label} onClick={()=>setModal({...modal,items:modal.items.filter(x=>associationKey(x)!==key),primary:modal.primary===key?undefined:modal.primary,dismissed:[...modal.dismissed,key]})}><X size={15}/></button></div>;})}{modal.primary&&<button type="button" className="ask-association-text" onClick={()=>setModal({...modal,primary:undefined})}>Clear primary context</button>}</div>
    {modalSuggestions.length>0&&<div className="ask-association-section ask-association-suggestions"><h3><AiIcon size={15}/> Suggested contexts</h3><p>Detected from your messages. Confirm the ones relevant to this conversation.</p>{modalSuggestions.map(a=>{const Icon=associationIcon(a),key=associationKey(a);return <div className="ask-association-row" key={key} data-kind={a.kind}><span className="ask-association-icon"><Icon size={17}/></span><span className="ask-association-copy"><strong>{a.label}</strong><small>{associationLabels[a.kind]}</small></span><button type="button" className="ask-outline" onClick={()=>setModal({...modal,items:uniqueAssociations([...modal.items,a])})}><Plus size={13}/> Link</button><button type="button" className="ask-icon-btn" aria-label={"Dismiss "+a.label} onClick={()=>setModal({...modal,dismissed:[...modal.dismissed,key]})}><X size={14}/></button></div>;})}{modalChat&&modal.items.some(a=>a.kind==="company")&&modalSuggestions.some(a=>a.kind==="company")&&<button type="button" className="ask-association-text" onClick={()=>{const target=modalSuggestions.find(a=>a.kind==="company")!;startNew();setDraftAssociations([target]);setInput("Help me prepare for an interview at "+target.label+".");setModal(null);setPanel(null);}}>Start a separate chat about {modalSuggestions.find(a=>a.kind==="company")?.label}</button>}</div>}
    <div className="ask-association-section"><h3>Link a context</h3><div className="ask-association-add"><select aria-label="Select company, job or role profile" value={associationChoice} onChange={e=>setAssociationChoice(e.target.value)}><option value="">Choose a company, application or role</option>{(["company","job","role"] as const).map(kind=><optgroup key={kind} label={associationLabels[kind]}>{catalog.filter(a=>a.kind===kind&&!modal.items.some(x=>associationKey(x)===associationKey(a))).map(a=><option key={associationKey(a)} value={associationKey(a)}>{a.label}{a.detail?" · "+a.detail:""}{a.kind==="job"?" · "+a.id:""}</option>)}</optgroup>)}</select><button type="button" className="ask-outline" disabled={!associationChoice} onClick={()=>{const a=catalog.find(x=>associationKey(x)===associationChoice);if(a){setModal({...modal,items:uniqueAssociations([...modal.items,a,...(a.kind==="job"&&a.detail?[companyAssociation(a.detail)]:[])]),dismissed:modal.dismissed.filter(k=>k!==associationChoice)});setAssociationChoice("");}}}><Plus size={14}/> Add</button></div><div className="ask-association-add"><input aria-label="New company name" placeholder="Enter another company name" maxLength={120} value={companyDraft} onChange={e=>setCompanyDraft(e.target.value)}/><button type="button" className="ask-outline" disabled={!companyDraft.trim()} onClick={()=>{const a=companyAssociation(companyDraft);setModal({...modal,items:uniqueAssociations([...modal.items,a]),dismissed:modal.dismissed.filter(k=>k!==associationKey(a))});setCompanyDraft("");}}><Plus size={14}/> Add</button></div></div>
   </div>}
   {modal.kind==="move"&&<div className="ask-move-options"><p>{modal.title}</p>{[{id:undefined,name:"No project"},...state.projects].map(p=><label key={p.id??"none"} data-selected={modal.projectId===p.id}><FolderOpen size={18}/><span>{p.name}</span><input type="radio" name="move-project" checked={modal.projectId===p.id} onChange={()=>setModal({...modal,projectId:p.id})}/></label>)}</div>}{modal.kind==="delete"&&<p>{modal.title}</p>}{error&&<p className="ask-form-error" role="alert">{error}</p>}
  </FormDialog>}
 </div></ApplicationLayout>;
}
