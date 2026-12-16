import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Clock3, Download, FileText, MoreHorizontal, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { ResumePreview } from "../components/ResumePreview";
import { createStudioProfile, downloadResumeText, readStudioProfiles, readStudioResume, removeStudioProfile, renameStudioProfile, setStudioStatus, studioBuilderPath } from "../resume-store";
import type { CareerProfile, ResumeDocument } from "../resume.types";
import type { StudioResume } from "../resume-store";
import "./resume-studio.css";
import "./resume-studio-overview.css";

type Modal={kind:"new"}|{kind:"rename"|"remove";profile:CareerProfile};
const templateName=(name:string)=>name[0].toUpperCase()+name.slice(1);
function updatedLabel(date:number){
 if(!date)return "Not edited yet";
 const now=new Date(), then=new Date(date);
 if(now.toDateString()===then.toDateString())return "Edited today";
 return "Edited "+then.toLocaleDateString("en-US",{month:"short",day:"numeric",...(then.getFullYear()!==now.getFullYear()?{year:"numeric"}:{})});
}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join("");}

function ProfileCard({profile,entry,index,onRename,onRemove,onStatus,onPrint}:{profile:CareerProfile;entry:StudioResume;index:number;onRename:()=>void;onRemove:()=>void;onStatus:()=>void;onPrint:()=>void}){
 const doc=entry.document;
 return <article className="rso-card" data-tone={index%3} data-design-id={`resume-profile-card-${profile.id}`}>
   <header className="rso-card-header"><span className="rso-avatar">{initials(profile.name)}</span><div className="rso-profile-name"><h3 title={profile.name}>{profile.name}</h3><small>Career profile</small></div>
    <details className="rso-menu"><summary aria-label={`Actions for ${profile.name}`}><MoreHorizontal size={20}/></summary><div className="rso-dropdown" onClick={e=>{const details=e.currentTarget.closest("details");if(details)details.open=false;}}>
      <button type="button" onClick={onRename}><Pencil size={15}/> Rename profile</button>
      <button type="button" onClick={onStatus}><CheckCircle2 size={15}/> {entry.status==="ready"?"Mark as draft":"Mark as ready"}</button>
      <button type="button" className="rso-danger" onClick={onRemove}><Trash2 size={15}/> Delete profile</button>
    </div></details>
   </header>
   <Link className="rso-thumbnail" to={studioBuilderPath(profile.id)} aria-label={`Edit ${doc.title}`}><div className="rso-mini-paper" aria-hidden="true"><ResumePreview doc={doc} designId={`resume-thumbnail-${profile.id}`}/></div><span className="rso-template-badge"><FileText size={12}/>{templateName(doc.settings.template)}</span></Link>
   <div className="rso-card-info"><h4 title={doc.title}>{doc.title}</h4><div className="rso-card-meta"><span className="rso-status" data-ready={entry.status==="ready"}>{entry.status==="ready"&&<Check size={12}/>} {entry.status==="ready"?"Ready":"Draft"}</span><span><Clock3 size={13}/>{updatedLabel(entry.updatedAt)}</span></div></div>
   <footer className="rso-card-actions"><Link to={studioBuilderPath(profile.id)} className="rso-button rso-edit"><Pencil size={15}/> Edit resume <ArrowRight className="rso-edit-arrow" size={15}/></Link>
     <details className="rso-menu rso-export-menu"><summary className="rso-export" aria-label={`Export ${doc.title}`} title="Export resume"><Download size={17}/><ChevronDown size={12}/></summary><div className="rso-dropdown" onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;}}><button type="button" onClick={onPrint}><Printer size={15}/> Save as PDF / Print</button><button type="button" onClick={()=>downloadResumeText(doc)}><FileText size={15}/> Plain text (.txt)</button></div></details>
   </footer>
 </article>;
}

export function ResumeStudioOverviewPage(){
 const navigate=useNavigate();
 const [profiles,setProfiles]=useState(readStudioProfiles);
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState<"recent"|"name">("recent");
 const [modal,setModal]=useState<Modal|null>(null);
 const [name,setName]=useState("");
 const [seed,setSeed]=useState<"library"|"blank">("library");
 const [error,setError]=useState("");
 const [printDoc,setPrintDoc]=useState<ResumeDocument|null>(null);
 const entries=profiles.map((profile,index)=>({profile,index,entry:readStudioResume(profile)}));
 const recent=[...entries].sort((a,b)=>b.entry.updatedAt-a.entry.updatedAt)[0];
 const visible=entries.filter(({profile,entry})=>`${profile.name} ${entry.document.title}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==="name"?a.profile.name.localeCompare(b.profile.name):b.entry.updatedAt-a.entry.updatedAt);
 useEffect(()=>{if(!printDoc)return;const finish=()=>setPrintDoc(null);window.addEventListener("afterprint",finish);const timer=window.setTimeout(()=>window.print(),150);return()=>{clearTimeout(timer);window.removeEventListener("afterprint",finish);};},[printDoc]);
 function refresh(){setProfiles(readStudioProfiles());}
 function openNew(){setName("");setSeed(profiles.length?"library":"blank");setError("");setModal({kind:"new"});}
 function showRename(profile:CareerProfile){setName(profile.name);setError("");setModal({kind:"rename",profile});}
 function submitName(){
   const trimmed=name.trim();
   if(!trimmed){setError("Enter a career profile name.");return;}
   if(profiles.some(p=>p.name.toLowerCase()===trimmed.toLowerCase()&&(modal?.kind!=="rename"||p.id!==modal.profile.id))){setError("A profile with this name already exists.");return;}
   if(modal?.kind==="new"){const profile=createStudioProfile(trimmed,seed==="library"?profiles[0]:undefined);setModal(null);navigate(studioBuilderPath(profile.id));}
   if(modal?.kind==="rename"){renameStudioProfile(modal.profile,trimmed);refresh();setModal(null);}
 }
 return <ApplicationLayout activeItem="resume-studio" designVariant="c"><div className="rso-page" data-design-id="resume-studio-overview">
   <header className="rso-page-header"><div><h1>Resume Studio</h1><p>Manage and customize the resume for each career profile.</p></div><button className="rso-button rso-primary" type="button" onClick={openNew}><Plus size={19}/> New career profile</button></header>
   {recent&&<section className="rso-recent" aria-label="Continue editing"><div className="rso-recent-illustration" aria-hidden="true"><div className="rso-recent-sheet"><span/><span/><span/><span/><span/><span/></div><div className="rso-recent-file"><FileText size={23}/></div></div><div className="rso-recent-copy"><span className="rso-recent-label"><Clock3 size={13}/> {recent.entry.updatedAt?"Recently edited":"Continue building"}</span><h2>{recent.entry.document.title}</h2><p>{recent.profile.name} <i/> {templateName(recent.entry.document.settings.template)} template <i/> {updatedLabel(recent.entry.updatedAt)}</p></div><Link to={studioBuilderPath(recent.profile.id)} className="rso-button rso-recent-action">Continue editing <ArrowRight size={17}/></Link></section>}
   <section className="rso-profiles" aria-label="Career profiles"><header className="rso-section-head"><div className="rso-section-title"><h2>Career profiles</h2><span>{profiles.length}</span></div><div className="rso-toolbar"><label className="rso-search"><Search size={17}/><input aria-label="Search career profiles" placeholder="Search profiles" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="rso-sort"><select aria-label="Sort career profiles" value={sort} onChange={e=>setSort(e.target.value as "recent"|"name")}><option value="recent">Last modified</option><option value="name">Profile name</option></select></label></div></header>
    {visible.length?<div className="rso-grid">{visible.map(({profile,entry,index})=><ProfileCard key={profile.id} profile={profile} entry={entry} index={index} onRename={()=>showRename(profile)} onRemove={()=>setModal({kind:"remove",profile})} onStatus={()=>{setStudioStatus(profile,entry.status==="ready"?"draft":"ready");refresh();}} onPrint={()=>setPrintDoc(entry.document)}/>)}</div>:<div className="rso-empty"><FileText size={29}/><h3>{profiles.length?"No matching career profiles":"Create your first career profile"}</h3><p>{profiles.length?"Try searching for a different profile name.":"Each profile comes with its own resume draft."}</p>{profiles.length?<button type="button" className="rso-button" onClick={()=>setQuery("")}>Clear search</button>:<button type="button" className="rso-button rso-primary" onClick={openNew}><Plus size={17}/> New career profile</button>}</div>}
   </section>
   {modal&&(modal.kind==="new"||modal.kind==="rename")&&<FormDialog title={modal.kind==="new"?"Create career profile":"Rename career profile"} description={modal.kind==="new"?"A resume draft will be created for this career profile.":"Update the name used in your resume workspace."} submitLabel={modal.kind==="new"?"Create & edit resume":"Save name"} onSubmit={submitName} onCancel={()=>setModal(null)}><label className="rso-dialog-label">Profile name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Senior Frontend Developer"/></label>{modal.kind==="new"&&<div className="rso-seed-options">{profiles.length>0&&<label className="rso-seed"><input type="radio" name="source" checked={seed==="library"} onChange={()=>setSeed("library")}/><span><strong>Start with career library</strong><small>Copy details from your existing profile.</small></span></label>}<label className="rso-seed"><input type="radio" name="source" checked={seed==="blank"} onChange={()=>setSeed("blank")}/><span><strong>Start from scratch</strong><small>Create an empty career profile and resume.</small></span></label></div>}{error&&<p className="rso-error">{error}</p>}</FormDialog>}
   {modal?.kind==="remove"&&<FormDialog title="Delete career profile?" description={`Remove ${modal.profile.name} and its corresponding resume from this workspace. Your original career library is unchanged.`} submitLabel="Delete profile" onSubmit={()=>{removeStudioProfile(modal.profile);refresh();setModal(null);}} onCancel={()=>setModal(null)}><p>This removes the saved resume draft from this design workspace.</p></FormDialog>}
   {printDoc&&<div className="rso-print"><ResumePreview doc={printDoc}/></div>}
 </div></ApplicationLayout>;
}
