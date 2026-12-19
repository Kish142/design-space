import { useState } from "react";
import { ResourceMenu } from "./ResourceMenu";
import { Copy, Pencil, Trash2, FolderOpen, Code2, GraduationCap, ArrowRight, Bookmark, BriefcaseBusiness, FileText, Lightbulb, MessageSquare, Plus, Search, Star, X } from "lucide-react";
import { filterPrompts, promptCategories, promptCategory, promptTitle } from "../ask-data";
import type { Project, Prompt, PromptCategory } from "../ask-data";

type Props={
 prompts:Prompt[];projects:Project[];projectId?:string;
 onCreate:(projectId?:string)=>void;onUse:(prompt:Prompt)=>void;onEdit:(prompt:Prompt)=>void;onDuplicate:(prompt:Prompt)=>void;
 onCopy:(prompt:Prompt)=>void;onMove:(prompt:Prompt)=>void;onDelete:(prompt:Prompt)=>void;onFavorite:(prompt:Prompt)=>void;
};
const icons={Resume:FileText,Interview:MessageSquare,Career:BriefcaseBusiness,General:Lightbulb,Learning:GraduationCap,Writing:Pencil,Development:Code2};
export function PromptArtwork(){
 return <svg className="ask-prompt-art" viewBox="0 0 133 115" fill="none" aria-hidden="true" focusable="false"><g stroke="#A1B8BD" strokeWidth=".7" opacity=".7"><ellipse cx="130" cy="51" rx="57" ry="49"/><ellipse cx="130" cy="51" rx="69" ry="61"/><ellipse cx="130" cy="51" rx="80" ry="73"/></g><g transform="translate(41 15) rotate(-10 35 40)"><rect x="18" y="1" width="62" height="79" rx="7" fill="#C5D6DC" stroke="#99B8BD"/><rect x="8" y="9" width="62" height="79" rx="7" fill="#F3F9F7" stroke="#96B7AC"/><path d="M47 9H61V44L54 37L47 44Z" fill="#C6DFCE" stroke="#8CB09A"/><path d="M20 27H39M20 40H40M20 53H57M20 63H53M20 73H43" stroke="#99B9AA" strokeWidth="2" strokeLinecap="round"/></g><path d="M110 9L113 16L120 19L113 22L110 29L107 22L100 19L107 16Z" fill="#9BB6B8"/></svg>;
}
export function PromptLibrary({prompts,projects,projectId,onCreate,onUse,onEdit,onDuplicate,onCopy,onMove,onDelete,onFavorite}:Props){
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState<PromptCategory|"All">("All");
 const [scope,setScope]=useState("all");
 const [favorites,setFavorites]=useState(false);
 const items=filterPrompts(prompts,{query,category,scope:projectId??scope,favorites});
 return <div className="ask-prompt-library" data-project-scope={!!projectId}>
  <div className="ask-prompt-controls">
   <button className="ask-primary ask-wide" onClick={()=>onCreate(projectId??(scope==="all"||scope==="personal"?undefined:scope))}><Plus size={16}/> Create prompt</button>
   <label className="ask-search"><Search size={15}/><input aria-label="Search saved prompts" placeholder="Search saved prompts…" value={query} onChange={e=>{setQuery(e.target.value);}}/>{query&&<button className="ask-history-clear" aria-label="Clear prompt search" onClick={()=>setQuery("")}><X size={14}/></button>}</label>
   <div className="ask-prompt-scope-row">{!projectId&&<select aria-label="Prompt workspace" value={scope} onChange={e=>{setScope(e.target.value);}}><option value="all">All workspaces</option><option value="personal">Personal prompts</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>}<button className="ask-prompt-favorites" aria-pressed={favorites} onClick={()=>{setFavorites(v=>!v);}}><Star size={14} fill={favorites?"currentColor":"none"}/> Favorites</button></div>
   <div className="ask-prompt-categories" aria-label="Prompt categories">{(["All",...promptCategories] as const).map(item=><button key={item} aria-pressed={category===item} onClick={()=>{setCategory(item);}}>{item}</button>)}</div>
  </div>
  <div className="ask-prompt-list"><div className="ask-prompt-list-title"><span>Saved prompts</span><span>{items.length}</span></div>
   {items.map(p=>{const kind=promptCategory(p),Icon=icons[kind];return <article className="ask-prompt-card" key={p.id}>
    <div className="ask-prompt-card-head"><span className="ask-prompt-category-icon" data-category={kind}><Icon size={18}/></span><div className="ask-prompt-card-name"><strong title={promptTitle(p)}>{promptTitle(p)}</strong><small>{p.projectId?projects.find(project=>project.id===p.projectId)?.name??"Project":"Personal"}</small></div><button className="ask-icon-btn ask-prompt-star" aria-label={p.favorite?"Remove from favorites":"Add to favorites"} title={p.favorite?"Remove from favorites":"Add to favorites"} aria-pressed={!!p.favorite} onClick={()=>onFavorite(p)}><Star size={17} fill={p.favorite?"currentColor":"none"}/></button><ResourceMenu label={"Actions for "+promptTitle(p)}><button onClick={()=>onFavorite(p)}><Star size={15}/> {p.favorite?"Remove favorite":"Add to favorites"}</button><button onClick={()=>onEdit(p)}><Pencil size={15}/> Edit prompt</button><button onClick={()=>onCopy(p)}><Copy size={15}/> Copy prompt</button><button onClick={()=>onDuplicate(p)}><Copy size={15}/> Duplicate prompt</button><button onClick={()=>onMove(p)}><FolderOpen size={15}/> Move to workspace</button><button data-danger onClick={()=>onDelete(p)}><Trash2 size={15}/> Delete prompt</button></ResourceMenu></div>
    <p className="ask-prompt-card-preview">{p.text}</p>
    <div className="ask-prompt-card-footer"><span className="ask-prompt-category-tag">{kind}</span><button className="ask-prompt-use" onClick={()=>onUse(p)}>Use prompt <ArrowRight size={13}/></button></div>
   </article>;})}
   {!items.length&&<div className="ask-prompt-empty"><Bookmark size={25}/><strong>{prompts.length?"No matching prompts":"No saved prompts yet"}</strong><small>{prompts.length?"Try a different search or change your filters.":"Save a reusable prompt to get started."}</small></div>}
  </div>
 </div>;
}
