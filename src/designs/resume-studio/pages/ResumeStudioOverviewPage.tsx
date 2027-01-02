import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Clock3, Download, FileText, MoreHorizontal, Pencil, Plus, Printer, Search, Trash2, UserRound } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { templateName } from "../components/ResumeTemplatePicker";
import { ResumePreview } from "../components/ResumePreview";
import { builderDocument, createStudioProfile, downloadResumeText, readStudioProfiles, readStudioResume, removeStudioProfile, renameStudioProfile, setStudioStatus, studioBuilderPath } from "../resume-store";
import type { CareerProfile, ResumeDocument } from "../resume.types";
import type { StudioResume } from "../resume-store";
import "./resume-studio.css";
import "./resume-studio-overview.css";

type Modal={kind:"new"}|{kind:"rename"|"remove";profile:CareerProfile};
function updatedLabel(date:number){
 if(!date)return "Not edited yet";
 const now=new Date(), then=new Date(date);
 if(now.toDateString()===then.toDateString())return "Edited today";
 return "Edited "+then.toLocaleDateString("en-US",{month:"short",day:"numeric",...(then.getFullYear()!==now.getFullYear()?{year:"numeric"}:{})});
}
function initials(name:string){return name.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join("");}

function ProfileCard({profile,entry,index,onRename,onRemove,onStatus,onPrint}:{profile:CareerProfile;entry:StudioResume;index:number;onRename:()=>void;onRemove:()=>void;onStatus:()=>void;onPrint:()=>void}){
 const doc=builderDocument(entry.document);
 return <article className="rso-card" data-tone={index%3} data-design-id={`resume-profile-card-${profile.id}`}>
   <header className="rso-card-header"><span className="rso-avatar">{initials(profile.name)}</span><div className="rso-profile-name"><h3 title={profile.name}>{profile.name}</h3><small>Career profile</small></div>
    <details className="rso-menu"><summary aria-label={`Actions for ${profile.name}`}><MoreHorizontal size={18}/></summary><div className="rso-dropdown" onClick={e=>{const details=e.currentTarget.closest("details");if(details)details.open=false;}}>
      <button type="button" onClick={onRename}><Pencil size={14}/> Rename profile</button>
      <button type="button" onClick={onStatus}><CheckCircle2 size={14}/> {entry.status==="ready"?"Mark as draft":"Mark as ready"}</button>
      <button type="button" className="rso-danger" onClick={onRemove}><Trash2 size={14}/> Delete profile</button>
    </div></details>
   </header>
   <Link className="rso-thumbnail" to={studioBuilderPath(profile.id)} aria-label={`Edit ${doc.title}`}><div className="rso-mini-paper" aria-hidden="true"><ResumePreview doc={doc} designId={`resume-thumbnail-${profile.id}`}/></div><span className="rso-template-badge"><FileText size={11}/>{templateName(doc.settings.template)}</span></Link>
   <div className="rso-card-info"><h4 title={doc.title}>{doc.title}</h4><div className="rso-card-meta"><span className="rso-status" data-ready={entry.status==="ready"}>{entry.status==="ready"&&<Check size={11}/>} {entry.status==="ready"?"Ready":"Draft"}</span><span><Clock3 size={12}/>{updatedLabel(entry.updatedAt)}</span></div></div>
   <footer className="rso-card-actions"><Link to={studioBuilderPath(profile.id)} className="rso-button rso-edit"><Pencil size={14}/> Edit resume <ArrowRight className="rso-edit-arrow" size={14}/></Link>
     <details className="rso-menu rso-export-menu"><summary className="rso-export" aria-label={`Export ${doc.title}`} title="Export resume"><Download size={15}/><ChevronDown size={11}/></summary><div className="rso-dropdown" onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;}}><button type="button" onClick={onPrint}><Printer size={14}/> Save as PDF / Print</button><button type="button" onClick={()=>downloadResumeText(doc)}><FileText size={14}/> Plain text (.txt)</button></div></details>
   </footer>
 </article>;
}

/** What a page assistant can read and change. */
export type ResumesAssistantApi={entries:{profile:CareerProfile;entry:StudioResume}[];copyProfile:(name:string,sourceId:string)=>void;removeProfile:(id:string)=>void};
export function ResumeStudioOverviewPage({assistant}:{assistant?:(api:ResumesAssistantApi)=>ReactNode}={}){
 const navigate=useNavigate();
 const [profiles,setProfiles]=useState(readStudioProfiles);
 const [query,setQuery]=useState("");
 const [sort,setSort]=useState<"recent"|"name">("recent");
 const [modal,setModal]=useState<Modal|null>(null);
 const [name,setName]=useState("");
 const [seed,setSeed]=useState<"copy"|"blank">("copy");
 const [copySourceId,setCopySourceId]=useState("");
 const [error,setError]=useState("");
 const [printDoc,setPrintDoc]=useState<ResumeDocument|null>(null);
 const entries=profiles.map((profile,index)=>({profile,index,entry:readStudioResume(profile)}));
 const recent=[...entries].sort((a,b)=>b.entry.updatedAt-a.entry.updatedAt)[0];
 const visible=entries.filter(({profile,entry})=>`${profile.name} ${entry.document.title}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==="name"?a.profile.name.localeCompare(b.profile.name):b.entry.updatedAt-a.entry.updatedAt);
 useEffect(()=>{if(!printDoc)return;const finish=()=>setPrintDoc(null);window.addEventListener("afterprint",finish);const timer=window.setTimeout(()=>window.print(),150);return()=>{clearTimeout(timer);window.removeEventListener("afterprint",finish);};},[printDoc]);
 function refresh(){setProfiles(readStudioProfiles());}
 function copyProfile(newName:string,sourceId:string){const source=profiles.find(p=>p.id===sourceId);if(!source)return;createStudioProfile(newName,source,readStudioResume(source).document);refresh();}
 function removeProfile(id:string){const profile=profiles.find(p=>p.id===id);if(!profile)return;removeStudioProfile(profile);refresh();}
 function openNew(){setName("");setSeed(profiles.length?"copy":"blank");setCopySourceId(profiles[0]?.id??"");setError("");setModal({kind:"new"});}
 function showRename(profile:CareerProfile){setName(profile.name);setError("");setModal({kind:"rename",profile});}
 function submitName(){
   const trimmed=name.trim();
   if(!trimmed){setError("Enter a career profile name.");return;}
   if(profiles.some(p=>p.name.toLowerCase()===trimmed.toLowerCase()&&(modal?.kind!=="rename"||p.id!==modal.profile.id))){setError("A profile with this name already exists.");return;}
   if(modal?.kind==="new"){const source=seed==="copy"?profiles.find(p=>p.id===copySourceId):undefined;if(seed==="copy"&&!source){setError("Select a profile to copy.");return;}const profile=createStudioProfile(trimmed,source,source?readStudioResume(source).document:undefined);setModal(null);navigate(studioBuilderPath(profile.id));}
   if(modal?.kind==="rename"){renameStudioProfile(modal.profile,trimmed);refresh();setModal(null);}
 }
 return <ApplicationLayout activeItem="resume-studio" designVariant="c" overlay={assistant?.({entries,copyProfile,removeProfile})}><div className="rso-page" data-design-id="resume-studio-overview">
   <header className="rso-page-header"><div><h1>Resume Studio</h1><p>Manage and customize the resume for each career profile.</p></div><button className="rso-button rso-primary" type="button" onClick={openNew}><Plus size={17}/> New career profile</button></header>
   {recent&&<section className="rso-recent" aria-label="Continue editing"><div className="rso-recent-illustration" aria-hidden="true"><div className="rso-recent-sheet"><span/><span/><span/><span/><span/><span/></div><div className="rso-recent-file"><FileText size={21}/></div></div><div className="rso-recent-copy"><span className="rso-recent-label"><Clock3 size={12}/> {recent.entry.updatedAt?"Recently edited":"Continue building"}</span><h2>{recent.entry.document.title}</h2><p>{recent.profile.name} <i/> {templateName(recent.entry.document.settings.template)} template <i/> {updatedLabel(recent.entry.updatedAt)}</p></div><Link to={studioBuilderPath(recent.profile.id)} className="rso-button rso-recent-action">Continue editing <ArrowRight size={15}/></Link></section>}
   <section className="rso-profiles" aria-label="Career profiles"><header className="rso-section-head"><div className="rso-section-title"><h2>Career profiles</h2><span>{profiles.length}</span></div><div className="rso-toolbar"><label className="rso-search"><Search size={15}/><input aria-label="Search career profiles" placeholder="Search profiles" value={query} onChange={e=>setQuery(e.target.value)}/></label><label className="rso-sort"><select aria-label="Sort career profiles" value={sort} onChange={e=>setSort(e.target.value as "recent"|"name")}><option value="recent">Last modified</option><option value="name">Profile name</option></select></label></div></header>
    {visible.length?<div className="rso-grid">{visible.map(({profile,entry,index})=><ProfileCard key={profile.id} profile={profile} entry={entry} index={index} onRename={()=>showRename(profile)} onRemove={()=>setModal({kind:"remove",profile})} onStatus={()=>{setStudioStatus(profile,entry.status==="ready"?"draft":"ready");refresh();}} onPrint={()=>setPrintDoc(builderDocument(entry.document))}/>)}</div>:<div className="rso-empty"><FileText size={26}/><h3>{profiles.length?"No matching career profiles":"Create your first career profile"}</h3><p>{profiles.length?"Try searching for a different profile name.":"Each profile comes with its own resume draft."}</p>{profiles.length?<button type="button" className="rso-button" onClick={()=>setQuery("")}>Clear search</button>:<button type="button" className="rso-button rso-primary" onClick={openNew}><Plus size={15}/> New career profile</button>}</div>}
   </section>
   {modal&&(modal.kind==="new"||modal.kind==="rename")&&<FormDialog headerTone="neutral" title={modal.kind==="new"?"Create profile":"Rename profile"} description={modal.kind==="new"?"Create a resume tailored to a role or career opportunity.":"Update the name used to identify this profile."} submitLabel={modal.kind==="new"?"Create profile":"Save changes"} onSubmit={submitName} onCancel={()=>setModal(null)}>
     <div className="rs-profile-form"><label className="rs-select-label"><span>Profile title <span className="rs-required">*</span></span><input required value={name} onChange={e=>{setName(e.target.value);setError("");}} placeholder="e.g. UI/UX Designer"/></label>
     {modal.kind==="new"&&<fieldset className="rs-profile-start"><legend>Start from</legend><label className="rs-profile-option"><input type="radio" name="source" checked={seed==="blank"} onChange={()=>setSeed("blank")}/><span><strong>Blank resume</strong><small>Start from scratch with empty sections.</small></span></label>
     {profiles.length>0&&<label className="rs-profile-option"><input type="radio" name="source" checked={seed==="copy"} onChange={()=>setSeed("copy")}/><span><strong>Copy from existing profile</strong><small>Duplicate an existing resume and customize it.</small></span></label>}
     {seed==="copy"&&profiles.length>0&&<label className="rs-select-label rs-copy-profile-label"><span>Select a profile to copy <span className="rs-required">*</span></span><span className="rs-copy-profile-select"><UserRound size={16}/><select required value={copySourceId} onChange={e=>{setCopySourceId(e.target.value);setError("");}}>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></span></label>}
     </fieldset>}{error&&<p className="rso-error" role="alert">{error}</p>}</div>
   </FormDialog>}
   {modal?.kind==="remove"&&<FormDialog title="Delete career profile?" description={`Remove ${modal.profile.name} and its corresponding resume from this workspace. Your original career library is unchanged.`} submitLabel="Delete profile" onSubmit={()=>{removeStudioProfile(modal.profile);refresh();setModal(null);}} onCancel={()=>setModal(null)}><p>This removes the saved resume draft from this design workspace.</p></FormDialog>}
   {printDoc&&<div className="rso-print"><ResumePreview doc={printDoc}/></div>}
 </div></ApplicationLayout>;
}
