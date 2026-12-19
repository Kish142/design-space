import { useState } from "react";
import type { ComponentProps } from "react";
import { PromptLibrary } from "./PromptLibrary";
import { Archive, ArchiveRestore, ArrowLeft, ArrowRight, Bookmark, Check, FileText, FolderOpen, History, Link2, MessageSquare, MoreHorizontal, Paperclip, Pencil, Pin, PinOff, Plus, Search, Send, Trash2, X } from "lucide-react";
import { formatSize, groupHistory, historySnippet, projectHistory } from "../ask-data";
import type { AskState, Attachment, Chat, HistoryMatch, Project } from "../ask-data";

export type ProjectTab="chats"|"files"|"instructions"|"prompts";
type Props={
 state:AskState;project:Project;busy:boolean;notice:string;tab:ProjectTab;onTabChange:(tab:ProjectTab)=>void;prompt:string;onPromptChange:(prompt:string)=>void;
 onBack:()=>void;onSend:(text:string,files:Attachment[])=>void;onOpenChat:(chat:Chat,match?:HistoryMatch)=>void;
 onPin:(chat:Chat)=>void;onRename:(chat:Chat)=>void;onMove:(chat:Chat)=>void;onRemove:(chat:Chat)=>void;onArchive:(chat:Chat)=>void;onDelete:(chat:Chat)=>void;onContexts:(chat:Chat)=>void;
 onEditProject:()=>void;onUpload:()=>void;onRemoveFile:(id:string)=>void;onSaveInstructions:(text:string)=>void;promptActions:Omit<ComponentProps<typeof PromptLibrary>,"prompts"|"projects"|"projectId">;
};
const tabs:{id:ProjectTab;label:string}[]=[{id:"chats",label:"Conversations"},{id:"files",label:"Files"},{id:"instructions",label:"Instructions"},{id:"prompts",label:"Prompts"}];

function ProjectArtwork(){
 return <svg className="ask-project-art" viewBox="0 0 180 143" aria-hidden="true" focusable="false" fill="none"><g stroke="#96B7B0" strokeWidth=".8" opacity=".7"><ellipse cx="174" cy="66" rx="63" ry="56"/><ellipse cx="174" cy="66" rx="76" ry="68"/><ellipse cx="174" cy="66" rx="89" ry="80"/></g><g transform="translate(57 25) rotate(-8 50 40)"><path d="M15 18H43L53 28H103V79H15Z" fill="#BED7D0" stroke="#80A89A"/><rect x="29" y="8" width="55" height="61" rx="6" fill="#F4F9F7" stroke="#A1BEB4"/><path d="M39 21H72M39 29H65M39 37H70" stroke="#91B3A8" strokeWidth="2" strokeLinecap="round"/><path d="M9 39H106L98 86H15Z" fill="#D1E5DC" stroke="#82AB98"/><rect x="62" y="48" width="48" height="30" rx="6" fill="#F5FAF7" stroke="#9BBDB0"/><path d="M78 77L71 84V77M72 58H99M72 65H89" stroke="#78A392" strokeWidth="1.6"/></g><path d="M148 16L151 23L158 26L151 29L148 36L145 29L138 26L145 23Z" fill="#8CB2A8"/></svg>;
}
export function ProjectWorkspace({state,project,busy,notice,onBack,onSend,onOpenChat,onPin,onRename,onMove,onRemove,onArchive,onDelete,onContexts,onEditProject,onUpload,onRemoveFile,onSaveInstructions,promptActions,tab,onTabChange,prompt,onPromptChange}:Props){
 const [query,setQuery]=useState("");
 const [archived,setArchived]=useState(false);

 const [selectedFiles,setSelectedFiles]=useState<string[]>([]);
 const [instructions,setInstructions]=useState(project.instructions);
 const [rowMenu,setRowMenu]=useState<string|null>(null);
 const [expanded,setExpanded]=useState<string[]>([]);
 const [saved,setSaved]=useState(false);
 const chats=state.chats.filter(c=>c.projectId===project.id);
 const prompts=state.prompts.filter(p=>p.projectId===project.id);
 const entries=projectHistory(state,project.id,query,archived);
 const groups=groupHistory(entries);
 const picked=project.files.filter(f=>selectedFiles.includes(f.id));
 const send=()=>{const text=prompt.trim();if(!text||busy)return;onSend(text,picked);onPromptChange("");setSelectedFiles([]);};
 const changeTab=(next:ProjectTab)=>{onTabChange(next);setRowMenu(null);if(next==="instructions"){setInstructions(project.instructions);setSaved(false);}};
 const highlight=(text:string)=>{const part=historySnippet(text,query);return <>{part.before}{part.match&&<mark>{part.match}</mark>}{part.after}</>;};
 const act=(action:(chat:Chat)=>void,chat:Chat)=>{setRowMenu(null);action(chat);};
 return <section className="ask-main ask-project-workspace" data-design-id="ask-project-workspace">
  <div className="ask-project-breadcrumb"><button onClick={onBack}><ArrowLeft size={15}/> Ask AI</button><span>/</span><span>Projects</span><span>/</span><strong>{project.name}</strong></div>
  <header className="ask-project-hero"><ProjectArtwork/><div className="ask-project-hero-content"><div className="ask-project-identity"><span className="ask-project-hero-icon"><FolderOpen size={27}/></span><div><h2>{project.name}</h2>{project.description&&<p>{project.description}</p>}</div></div><div className="ask-project-hero-meta"><span><MessageSquare size={13}/>{chats.filter(c=>!c.archived).length} conversations</span><span><FileText size={13}/>{project.files.length} files</span><span><Bookmark size={13}/>{prompts.length} prompts</span><span className="ask-project-memory"><History size={13}/> Conversation-only memory</span></div></div><button className="ask-icon-btn ask-project-settings" title="Edit project" aria-label="Edit project" onClick={onEditProject}><MoreHorizontal size={20}/></button></header>
  <nav className="ask-project-tabs" aria-label="Project workspace sections">{tabs.map(t=><button key={t.id} aria-pressed={tab===t.id} onClick={()=>changeTab(t.id)}>{t.label}</button>)}</nav>
  <div className="ask-project-workspace-scroll"><div className="ask-project-workspace-content">
   {notice&&<div className="ask-notice" role="status">{notice}</div>}
   {tab==="chats"&&<>
    <div className="ask-project-new-composer"><span className="ask-project-composer-scope"><FolderOpen size={15}/>{project.name}</span>
     {picked.length>0&&<div className="ask-project-picked-files">{picked.map(f=><span key={f.id}><Paperclip size={12}/>{f.name}<button aria-label={"Remove "+f.name+" from composer"} onClick={()=>setSelectedFiles(v=>v.filter(id=>id!==f.id))}><X size={13}/></button></span>)}</div>}
     <textarea aria-label="Start a project conversation" rows={2} value={prompt} placeholder="Start a conversation in this project…" onChange={e=>onPromptChange(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send();}}}/>
     <div className="ask-project-composer-footer"><button className="ask-outline" onClick={()=>changeTab("files")}><Paperclip size={15}/> Project files</button><button className="ask-outline" onClick={()=>changeTab("instructions")}><FileText size={15}/> Instructions</button><button className="ask-send" title="Start project conversation" aria-label="Start project conversation" disabled={!prompt.trim()||busy} onClick={send}><Send size={18}/></button></div>
    </div>
    <div className="ask-project-conversation-head"><h3>Conversations <small>{entries.length}</small></h3><label className="ask-search"><Search size={15}/><input aria-label="Search project conversations" placeholder="Search chats…" value={query} onChange={e=>{setQuery(e.target.value);setExpanded([]);setRowMenu(null);}}/>{query&&<button className="ask-history-clear" aria-label="Clear project search" onClick={()=>setQuery("")}><X size={14}/></button>}</label></div>
    <div className="ask-project-chat-filter"><button aria-pressed={!archived} onClick={()=>{setArchived(false);setRowMenu(null);}}>Active</button><button aria-pressed={archived} onClick={()=>{setArchived(true);setRowMenu(null);}}><Archive size={13}/> Archived <span>{chats.filter(c=>c.archived).length}</span></button></div>
    {groups.map(group=><section key={group.label} className="ask-project-chat-group"><h4>{group.label}{group.label==="Pinned"&&<Pin size={12}/>}</h4>{group.entries.map(entry=>{const c=entry.chat,preview=c.messages.find(m=>m.role==="user")?.text??"Conversation",open=rowMenu===c.id;return <div className="ask-project-chat-entry" key={c.id}><div className="ask-project-chat-row"><button className="ask-project-chat-open" onClick={()=>onOpenChat(c)} title={c.title}><span className="ask-project-chat-icon" data-pinned={!!c.pinned}>{c.pinned?<Pin size={17}/>:<MessageSquare size={17}/>}</span><span className="ask-project-chat-copy"><strong>{query.trim()&&entry.titleMatch?highlight(c.title):c.title}</strong><small>{preview}</small></span><time dateTime={new Date(c.updatedAt).toISOString()}>{new Date(c.updatedAt).toDateString()===new Date().toDateString()?new Date(c.updatedAt).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):new Date(c.updatedAt).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}</time></button><button className="ask-icon-btn ask-project-chat-menu-toggle" aria-label={"Actions for "+c.title} aria-expanded={open} onClick={()=>setRowMenu(open?null:c.id)}><MoreHorizontal size={18}/></button></div>
     {query.trim()&&entry.matches.length>0&&<div className="ask-project-matches">{entry.matches.slice(0,expanded.includes(c.id)?undefined:2).map(match=><button className="ask-history-match" key={match.messageId} onClick={()=>onOpenChat(c,match)}><span>{highlight(match.text)}</span><ArrowRight size={13}/></button>)}{entry.matches.length>2&&<button className="ask-history-expand" onClick={()=>setExpanded(v=>v.includes(c.id)?v.filter(id=>id!==c.id):[...v,c.id])}>{expanded.includes(c.id)?"Show fewer":"Show all "+entry.matches.length+" matches"}</button>}</div>}
     {open&&<div className="ask-project-chat-actions"><button onClick={()=>act(onPin,c)}>{c.pinned?<PinOff size={15}/>:<Pin size={15}/>} {c.pinned?"Unpin":"Pin"}</button><button onClick={()=>act(onRename,c)}><Pencil size={15}/> Rename</button><button onClick={()=>act(onMove,c)}><FolderOpen size={15}/> Move to project</button><button onClick={()=>act(onContexts,c)}><Link2 size={15}/> Manage contexts</button><button onClick={()=>act(onRemove,c)}><X size={15}/> Remove from project</button><button onClick={()=>act(onArchive,c)}>{c.archived?<ArchiveRestore size={15}/>:<Archive size={15}/>} {c.archived?"Restore":"Archive"}</button><button className="ask-project-delete-action" onClick={()=>act(onDelete,c)}><Trash2 size={15}/> Delete</button></div>}
    </div>;})}</section>)}
    {!entries.length&&<div className="ask-project-empty"><MessageSquare size={24}/><strong>{query?"No matching conversations":archived?"No archived conversations":"No conversations yet"}</strong><span>{query?"Try another title, topic or keyword.":archived?"Archived project chats will appear here.":"Start a conversation using the composer above."}</span></div>}
   </>}
   {tab==="files"&&<><div className="ask-project-section-head"><div><h3>Project files</h3><p>Add document references for new conversations.</p></div><button className="ask-primary" onClick={onUpload}><Plus size={16}/> Upload files</button></div>{project.files.map(f=><div className="ask-project-resource-row" key={f.id}><span className="ask-project-resource-icon"><FileText size={18}/></span><span className="ask-project-chat-copy"><strong>{f.name}</strong><small>{formatSize(f.size)} · File reference</small></span><button className="ask-outline" onClick={()=>{setSelectedFiles(v=>v.includes(f.id)?v:[...v,f.id]);changeTab("chats");}}>{selectedFiles.includes(f.id)?<Check size={14}/>:<Plus size={14}/>} Attach</button><button className="ask-icon-btn" title="Remove file" aria-label={"Remove "+f.name} onClick={()=>{setSelectedFiles(v=>v.filter(id=>id!==f.id));onRemoveFile(f.id);}}><Trash2 size={16}/></button></div>)}{!project.files.length&&<div className="ask-project-empty"><FileText size={24}/><strong>No files yet</strong><span>Upload a document reference to this project.</span></div>}<p className="ask-instructions">This prototype stores file names and sizes, not document contents.</p></>}
   {tab==="instructions"&&<><div className="ask-project-section-head"><div><h3>Project instructions</h3><p>Set the background and preferences for this workspace.</p></div></div><textarea className="ask-project-instructions-input" aria-label="Project instructions" placeholder="Add project instructions…" rows={6} value={instructions} onChange={e=>{setInstructions(e.target.value);setSaved(false);}}/><div className="ask-project-instructions-footer"><button className="ask-primary" onClick={()=>{onSaveInstructions(instructions);setSaved(true);}} disabled={instructions===project.instructions}>{saved?<Check size={15}/>:null}{saved?"Saved":"Save instructions"}</button></div><div className="ask-project-memory-note"><History size={18}/><span><strong>Conversation-only memory</strong><small>Instructions are stored for this project. Live AI context processing and cross-conversation memory are not connected in this prototype.</small></span></div></>}
   {tab==="prompts"&&<PromptLibrary prompts={state.prompts} projects={state.projects} projectId={project.id} {...promptActions}/>}
  </div></div>
 </section>;
}
