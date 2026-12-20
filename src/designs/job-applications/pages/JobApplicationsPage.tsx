import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, Clock3, ExternalLink, FileCheck2, FileText, History, Link2, Mail, MapPin, MoreHorizontal, NotebookPen, Pencil, Phone, Plus, RefreshCw, Search, Sparkles, Trash2, UserRound, X } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { TextField, TextAreaField, SelectField } from "../../../design-system/forms/FormControls";
import { readStudioProfiles, studioBuilderPath } from "../../resume-studio/resume-store";
import { ApplicationStats } from "../components/ApplicationStats";
import { ApplicationStatsGlow } from "../components/ApplicationStatsGlow";
import { ApplicationStatusOptions } from "../components/ApplicationStatusOptions";
import { ApplicationForm } from "../components/ApplicationForm";
import { applicationPath, blankApplication, changeApplicationStatus, filterApplications, formatDate, needsFollowUp, sources, statusLabels, validContactPhone, validWebUrl } from "../application-data";
import { applicationStatuses } from "../application.types";
import type { ApplicationFilter, ApplicationStatus, JobApplication } from "../application.types";
import { readApplications, saveApplications } from "../application-store";
import "./job-applications.css";

const pageSize=5;
type RecruiterContact=Pick<JobApplication,"contact"|"contactRole"|"contactEmail"|"contactPhone">;
type Modal={kind:"edit";draft:JobApplication;editing:boolean}|{kind:"status";ids:string[];status:ApplicationStatus}|{kind:"followup";id:string;date:string}|{kind:"delete";id:string}|{kind:"prepare";id:string}|{kind:"notes";id:string;notes:string}|{kind:"contact";id:string;draft:RecruiterContact}|{kind:"resume";id:string;profileId:string};
const colors=["#E7EEF6","#E4EFE7","#EEE8F5","#F4EBDD","#E9EDF0"];
function Avatar({item,index=0}:{item:JobApplication;index?:number}){
 const url=validWebUrl(item.logoUrl);
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[url]);
 return <span className="ja-logo" style={{background:colors[index%colors.length]}}>{url&&!failed?<img src={url} alt="" onError={()=>setFailed(true)} loading="lazy"/>:item.company.split(/\s+/).filter(Boolean).slice(0,2).map(word=>word[0].toUpperCase()).join("")}</span>;
}
function StatusChip({status}:{status:ApplicationStatus}){return <span className="ja-chip" data-status={status}><i/>{statusLabels[status]}</span>;}
function contactValues(item:JobApplication):RecruiterContact{
 return {contact:item.contact,contactRole:item.contactRole,contactEmail:item.contactEmail,contactPhone:item.contactPhone};
}
function hasContact(item:JobApplication){return Object.values(contactValues(item)).some(value=>value.trim());}
function RecruiterContactLinks({item,detail=false}:{item:JobApplication;detail?:boolean}){
 const phone=validContactPhone(item.contactPhone);
 if(!item.contactEmail&&!item.contactPhone)return null;
 return <div className={detail?"ja-recruiter-methods":"ja-recruiter-links"}>
   {item.contactEmail&&<div className="ja-contact-method">
     {detail&&<span className="ja-contact-method-label"><Mail size={13} aria-hidden="true"/> Email</span>}
     <a href={"mailto:"+encodeURIComponent(item.contactEmail).replace(/%40/g,"@")} title={item.contactEmail}>{!detail&&<Mail size={13} aria-hidden="true"/>}<span>{item.contactEmail}</span></a>
   </div>}
   {item.contactPhone&&<div className="ja-contact-method">
     {detail&&<span className="ja-contact-method-label"><Phone size={13} aria-hidden="true"/> Phone</span>}
     {phone?<a href={"tel:"+phone} title={item.contactPhone}>{!detail&&<Phone size={13} aria-hidden="true"/>}<span>{item.contactPhone}</span></a>:<span className="ja-recruiter-phone">{!detail&&<Phone size={13} aria-hidden="true"/>}<span>{item.contactPhone}</span></span>}
   </div>}
 </div>;
}
function applicationLink(id:string){return applicationPath+"?application="+encodeURIComponent(id);}
function RowActions({item,onModal,showView=true}:{item:JobApplication;onModal:(modal:Modal)=>void;showView?:boolean}){
 const jobUrl=validWebUrl(item.jobUrl);
 return <details className="ja-menu"><summary aria-label={`Actions for ${item.company}`} title="Application actions"><MoreHorizontal size={17}/></summary><div className="ja-menu-items" onClick={e=>{const node=e.currentTarget.closest("details");if(node)node.open=false;}}>
   {showView&&<Link to={applicationLink(item.id)}><FileText size={14}/> View application</Link>}
   <button type="button" onClick={()=>onModal({kind:"edit",draft:{...item},editing:true})}><Pencil size={14}/> Edit application</button>
   <button type="button" onClick={()=>onModal({kind:"status",ids:[item.id],status:item.status})}><RefreshCw size={14}/> Update status</button>
   <button type="button" onClick={()=>onModal({kind:"followup",id:item.id,date:item.followUp})}><CalendarClock size={14}/> Set follow-up</button>
   {jobUrl&&<a href={jobUrl} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open job posting</a>}
   <button type="button" className="ja-prepare-link" onClick={()=>onModal({kind:"prepare",id:item.id})}><Sparkles size={14}/> Prepare for this job</button>
   <button type="button" className="ja-danger" onClick={()=>onModal({kind:"delete",id:item.id})}><Trash2 size={14}/> Delete application</button>
 </div></details>;
}
export function JobApplicationsPage({statsVariant="classic"}:{statsVariant?:"classic"|"glow"|"glow-count"}={}){
 const [params,setParams]=useSearchParams();
 const [items,setItems]=useState(readApplications);
 const [status,setStatus]=useState<ApplicationFilter>("all");
 const [query,setQuery]=useState("");
 const [source,setSource]=useState("");
 const [sort,setSort]=useState<"newest"|"oldest">("newest");
 const [followUp,setFollowUp]=useState(false);
 const [showFilters,setShowFilters]=useState(false);
 const [page,setPage]=useState(1);
 const [selected,setSelected]=useState<string[]>([]);
 const [modal,setModal]=useState<Modal|null>(null);
 const [error,setError]=useState("");
 const [toast,setToast]=useState("");
 const profiles=readStudioProfiles();
 const detail=items.find(a=>a.id===params.get("application"));
 const detailProfile=profiles.find(p=>p.id===detail?.resumeProfileId);
 const due=items.filter(a=>needsFollowUp(a)).length;
 const filtered=filterApplications(items,{query,status,source,followUp,sort});
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize)),activePage=Math.min(page,pages);
 const visible=filtered.slice((activePage-1)*pageSize,activePage*pageSize);
 const allChecked=visible.length>0&&visible.every(a=>selected.includes(a.id));
 const selectedItems=items.filter(a=>selected.includes(a.id));
 const modalItem=modal&&"id" in modal?items.find(a=>a.id===modal.id):undefined;
 useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(""),3500);return()=>window.clearTimeout(timer);},[toast]);
 useEffect(()=>{
   const close=(event:PointerEvent)=>{document.querySelectorAll<HTMLDetailsElement>(".ja-menu[open]").forEach(menu=>{if(!menu.contains(event.target as Node))menu.open=false;});};
   const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){document.querySelectorAll<HTMLDetailsElement>(".ja-menu[open]").forEach(menu=>{menu.open=false;menu.querySelector("summary")?.focus();});}};
   document.addEventListener("pointerdown",close);document.addEventListener("keydown",escape);return()=>{document.removeEventListener("pointerdown",close);document.removeEventListener("keydown",escape);};
 },[]);
 function commit(next:JobApplication[],message:string){setItems(next);setToast(saveApplications(next)?message:message+" Changes are saved for this session only.");}
 function openModal(next:Modal){setError("");setModal(next);}
 function closeModal(){setModal(null);setError("");}
 function filterStatus(value:ApplicationFilter){setStatus(value);setPage(1);setSelected([]);}
 function toggleFollowUp(){setFollowUp(v=>!v);setPage(1);setSelected([]);}
 function resetFilters(){setStatus("all");setQuery("");setSource("");setFollowUp(false);setSort("newest");setPage(1);setSelected([]);}
 function toggleSelection(id:string){setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
 function togglePageSelection(){setSelected(old=>allChecked?old.filter(id=>!visible.some(a=>a.id===id)):[...new Set([...old,...visible.map(a=>a.id)])]);}
 function saveForm(){
   if(modal?.kind!=="edit")return;
   const draft={...modal.draft,company:modal.draft.company.trim(),title:modal.draft.title.trim(),contactEmail:modal.draft.contactEmail.trim(),contactPhone:modal.draft.contactPhone.trim()};
   if(!draft.company||!draft.title||!draft.appliedDate){setError("Enter a company, job title and applied date.");return;}
   if((draft.jobUrl.trim()&&!validWebUrl(draft.jobUrl))||(draft.logoUrl.trim()&&!validWebUrl(draft.logoUrl))){setError("Enter a valid HTTP or HTTPS URL.");return;}
   if(draft.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactEmail)){setError("Enter a valid contact email.");return;}
   if(draft.contactPhone&&!validContactPhone(draft.contactPhone)){setError("Enter a valid contact phone number, including country code if needed.");return;}
   const old=items.find(a=>a.id===draft.id);
   const saved=old?{...changeApplicationStatus({...draft,status:old.status,history:old.history},draft.status)}:{...draft,history:[{status:draft.status,at:new Date().toISOString()}]};
   commit(old?items.map(a=>a.id===draft.id?saved:a):[saved,...items],old?"Application updated.":"Application added.");
   if(!old)resetFilters();closeModal();
 }
 function saveStatus(){if(modal?.kind!=="status")return;commit(items.map(item=>modal.ids.includes(item.id)?changeApplicationStatus(item,modal.status):item),"Application status updated.");setSelected([]);closeModal();}
 function saveFollowUp(){if(modal?.kind!=="followup")return;commit(items.map(item=>item.id===modal.id?{...item,followUp:modal.date}:item),modal.date?"Follow-up date saved.":"Follow-up removed.");closeModal();}
 function saveContact(){
   if(modal?.kind!=="contact")return;
   const draft={contact:modal.draft.contact.trim(),contactRole:modal.draft.contactRole.trim(),contactEmail:modal.draft.contactEmail.trim(),contactPhone:modal.draft.contactPhone.trim()};
   if(draft.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactEmail)){setError("Enter a valid contact email.");return;}
   if(draft.contactPhone&&!validContactPhone(draft.contactPhone)){setError("Enter a valid contact phone number.");return;}
   commit(items.map(item=>item.id===modal.id?{...item,...draft}:item),"Recruiter contact saved.");closeModal();
 }
 function saveResume(){
   if(modal?.kind!=="resume")return;
   if(modal.profileId&&!profiles.some(profile=>profile.id===modal.profileId)){setError("Choose an available resume profile.");return;}
   commit(items.map(item=>item.id===modal.id?{...item,resumeProfileId:modal.profileId}:item),modal.profileId?"Resume linked.":"Resume link removed.");closeModal();
 }
 function saveNotes(){if(modal?.kind!=="notes")return;commit(items.map(item=>item.id===modal.id?{...item,notes:modal.notes.trim()}:item),"Application notes saved.");closeModal();}
 function remove(){if(modal?.kind!=="delete")return;commit(items.filter(a=>a.id!==modal.id),"Application removed.");setSelected(old=>old.filter(id=>id!==modal.id));if(params.get("application")===modal.id)setParams({});closeModal();}
 function copyPreparation(item:JobApplication){const text=`Help me prepare for an interview for ${item.title} at ${item.company}.\nJob description: ${item.description||"Not provided"}\nCreate a focused preparation plan covering core skills, technical topics, and relevant questions.`;if(navigator.clipboard?.writeText)void navigator.clipboard.writeText(text).then(()=>setToast("Preparation prompt copied.")).catch(()=>setError("Could not copy. Select the preparation text manually."));else setError("Clipboard is unavailable. Select the preparation text manually.");}
 return <ApplicationLayout activeItem="job-applications" designVariant="c"><div className="ja-page" data-design-id="job-applications">
   {detail?<div className="ja-detail" data-design-id="job-application-detail">
     <Link to={applicationPath} className="ja-back"><ArrowLeft size={14}/> All applications</Link>
     <header className="ja-detail-hero" data-design-id="job-detail-hero">
       <div className="ja-detail-head">
         <Avatar item={detail}/>
         <div className="ja-detail-heading">
           <h1>{detail.title}</h1>
           <p><strong>{detail.company}</strong>{detail.location&&<span><MapPin size={12}/>{detail.location}</span>}</p>
         </div>
         <div className="ja-detail-actions">
           <StatusChip status={detail.status}/>
           <button type="button" className="ja-outline" onClick={()=>openModal({kind:"edit",draft:{...detail},editing:true})}><Pencil size={14}/> Edit</button>
           <RowActions item={detail} onModal={openModal} showView={false}/>
         </div>
       </div>
       <dl className="ja-detail-meta" aria-label="Application details">
         {[
           {label:"Applied on",value:formatDate(detail.appliedDate),Icon:CalendarDays,tone:"blue"},
           {label:"Employment",value:detail.employment||"Not specified",Icon:BriefcaseBusiness,tone:"green"},
           {label:"Source",value:detail.source||"Not specified",Icon:Link2,tone:"violet"},
           {label:"Work arrangement",value:detail.workMode||"Not specified",Icon:MapPin,tone:"gold"},
         ].map(({label,value,Icon,tone})=><div className="ja-meta-item" key={label}>
           <span className="ja-meta-icon" data-tone={tone}><Icon size={15}/></span>
           <div><dt>{label}</dt><dd>{value}</dd></div>
         </div>)}
       </dl>
     </header>
     <div className="ja-detail-grid">
       <div className="ja-detail-main">
         <section className="ja-detail-card" data-tone="sage" data-design-id="job-detail-description">
           <header className="ja-detail-card-head"><h2><span className="ja-category-icon" data-tone="blue"><FileText size={14} aria-hidden="true"/></span>Job description</h2></header>
           <div className="ja-detail-card-body">
             <p className="ja-prewrap">{detail.description||"No job description added."}</p>
             {validWebUrl(detail.jobUrl)&&<a href={validWebUrl(detail.jobUrl)} target="_blank" rel="noreferrer" className="ja-inline-link"><ExternalLink size={14}/> Open original job posting</a>}
           </div>
         </section>
         <section className="ja-detail-card" data-tone="neutral" data-design-id="job-detail-notes">
           <header className="ja-detail-card-head"><h2><span className="ja-category-icon" data-tone="gold"><NotebookPen size={14} aria-hidden="true"/></span>Personal notes</h2><button type="button" className="ja-outline ja-compact-action" onClick={()=>openModal({kind:"notes",id:detail.id,notes:detail.notes})}><Pencil size={13}/> {detail.notes.trim()?"Edit notes":"Add note"}</button></header>
           <div className="ja-detail-card-body">
             {detail.notes.trim()?<p className="ja-prewrap ja-notes-text">{detail.notes}</p>:<div className="ja-notes-empty">
               <span className="ja-resource-icon" data-tone="neutral"><FileText size={17}/></span>
               <div><strong>No notes added yet</strong><p>Keep track of recruiter conversations and interview insights.</p></div>
             </div>}
           </div>
         </section>
         <div className="ja-resource-grid">
           <section className="ja-detail-card ja-recruiter-card" data-design-id="job-detail-contact">
             <header className="ja-detail-card-head">
               <h2><span className="ja-category-icon" data-tone="violet"><UserRound size={14} aria-hidden="true"/></span>Recruiter contact</h2>
               <button type="button" className="ja-outline ja-compact-action" onClick={()=>openModal({kind:"contact",id:detail.id,draft:contactValues(detail)})}>{hasContact(detail)?<><Pencil size={13}/> Edit</>:<><Plus size={13}/> Add contact</>}</button>
             </header>
             <div className="ja-detail-card-body ja-recruiter-body">
               {hasContact(detail)?<>
                 <div className="ja-recruiter-identity">
                   <span className="ja-contact-avatar" aria-hidden="true">{detail.contact.trim()?detail.contact.trim().split(/\s+/).slice(0,2).map(part=>part[0].toUpperCase()).join(""):<UserRound size={15}/>}</span>
                   <div className="ja-resource-text"><strong>{detail.contact||"Recruiter"}</strong>{detail.contactRole&&<p>{detail.contactRole}</p>}</div>
                 </div>
                 {detail.contactEmail||detail.contactPhone?<RecruiterContactLinks item={detail} detail/>:<p className="ja-contact-empty-details">No email or phone added.</p>}
               </>:<p className="ja-contact-empty-details">No recruiter contact added.</p>}
             </div>
           </section>
           <section className="ja-detail-card" data-design-id="job-detail-resume">
             <header className="ja-detail-card-head"><h2><span className="ja-category-icon" data-tone="green"><FileCheck2 size={14} aria-hidden="true"/></span>Resume used</h2>{detailProfile&&<button type="button" className="ja-outline ja-compact-action" onClick={()=>openModal({kind:"resume",id:detail.id,profileId:detail.resumeProfileId})}><Pencil size={13}/> Change</button>}</header>
             <div className="ja-detail-card-body">
               <div className="ja-resource ja-resume-row">
                 <div className="ja-resource-text"><strong>{detailProfile?.name||"No resume linked"}</strong></div>
                 {detailProfile?<Link className="ja-outline ja-compact-action ja-resume-action" to={studioBuilderPath(detailProfile.id)}>Open resume <ArrowRight size={14}/></Link>:<button type="button" className="ja-outline ja-compact-action ja-resume-action" onClick={()=>openModal({kind:"resume",id:detail.id,profileId:detail.resumeProfileId})}>Link resume <Plus size={14}/></button>}
               </div>
             </div>
           </section>
         </div>
       </div>
       <aside className="ja-detail-side">
         <section className="ja-detail-card" data-tone="mineral" data-design-id="job-detail-progress">
           <header className="ja-detail-card-head"><h2><span className="ja-category-icon" data-tone="indigo"><History size={14} aria-hidden="true"/></span>Application progress</h2><button type="button" className="ja-outline ja-compact-action" onClick={()=>openModal({kind:"status",ids:[detail.id],status:detail.status})}>Update status <ChevronDown size={14}/></button></header>
           <div className="ja-detail-card-body">
             {detail.history.length?<ol className="ja-timeline">{[...detail.history].reverse().map((entry,i)=><li key={entry.at+":"+i} data-status={entry.status} data-current={i===0}>
               <span className="ja-timeline-dot" aria-hidden="true"/>
               <div className="ja-event"><strong>{statusLabels[entry.status]}</strong><p>{formatDate(entry.at)}{i===0&&<span> · Current status</span>}</p></div>
             </li>)}</ol>:<div className="ja-timeline-empty"><StatusChip status={detail.status}/><p>No status history recorded yet.</p></div>}
           </div>
         </section>
         <section className="ja-detail-card ja-detail-followup" data-design-id="job-detail-followup" data-scheduled={Boolean(detail.followUp)}>
           <header className="ja-detail-card-head">
             <h2><span className="ja-category-icon" data-tone="terracotta"><CalendarClock size={14} aria-hidden="true"/></span>Next follow-up</h2>
             <button type="button" className="ja-outline ja-compact-action" onClick={()=>openModal({kind:"followup",id:detail.id,date:detail.followUp})}>{detail.followUp?<><Pencil size={13}/> Change</>:<><Plus size={13}/> Set date</>}</button>
           </header>
           <div className="ja-detail-card-body ja-followup-date">
             <span className="ja-resource-icon" data-tone="gold"><CalendarClock size={18}/></span>
             <div className="ja-followup-copy">{detail.followUp?<time dateTime={detail.followUp}>{formatDate(detail.followUp)}</time>:<span>No follow-up scheduled</span>}</div>
           </div>
         </section>
         <section className="ja-detail-prep" data-design-id="job-detail-preparation">
           <div className="ja-prep-heading"><h2><span className="ja-category-icon" data-tone="teal"><Sparkles size={14} aria-hidden="true"/></span>Interview preparation</h2></div>
           <p>Review the job requirements and plan your interview preparation.</p>
           <button type="button" className="ja-primary" onClick={()=>openModal({kind:"prepare",id:detail.id})}><Sparkles size={14}/> Prepare for this job <ArrowRight size={14}/></button>
         </section>
       </aside>
     </div>
   </div>:<>
   <header className="ja-header"><div><h1>Job Applications</h1><p>Track your applications and manage your job search progress.</p></div><button className="ja-primary" type="button" onClick={()=>openModal({kind:"edit",draft:blankApplication(),editing:false})}><Plus size={16}/> Add application</button></header>
   {statsVariant!=="classic"?<ApplicationStatsGlow items={items} selected={status} onSelect={filterStatus} meta={statsVariant==="glow-count"?"count":"weekly"}/>:<ApplicationStats items={items} selected={status} onSelect={filterStatus}/>}
   {due>0&&<div className="ja-followup" data-active={followUp}><span className="ja-followup-icon"><CalendarClock size={18}/></span><div><strong>{due} {due===1?"application needs":"applications need"} a follow-up</strong><p>Review upcoming reminders and pending responses.</p></div><button type="button" className="ja-followup-button" aria-pressed={followUp} onClick={toggleFollowUp}>{followUp?"Clear follow-up filter":"View follow-ups"} <ChevronRight size={14}/></button></div>}
   <section className="ja-list" data-design-id="job-applications-table">
     <header className="ja-list-head"><h2>{status==="all"?"All applications":statusLabels[status]}</h2><span className="ja-count">{filtered.length}</span></header>
     <div className="ja-toolbar"><label className="ja-search"><Search size={15}/><input aria-label="Search applications" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);setSelected([]);}} placeholder="Search company, job or contact"/>{query&&<button type="button" aria-label="Clear search" onClick={()=>{setQuery("");setPage(1);}}><X size={14}/></button>}</label>
       <label className="ja-filter"><select aria-label="Filter by status" value={status} onChange={e=>filterStatus(e.target.value as ApplicationFilter)}><option value="all">All statuses</option>{applicationStatuses.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select></label>
       <label className="ja-filter"><select aria-label="Sort by applied date" value={sort} onChange={e=>{setSort(e.target.value as "newest"|"oldest");setPage(1);}}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>
       <button className="ja-outline" type="button" aria-expanded={showFilters} onClick={()=>setShowFilters(v=>!v)}>Filters <ChevronDown size={14}/></button>
     </div>
     {(showFilters||source||followUp)&&<div className="ja-extra-filters"><label className="ja-filter"><select aria-label="Application source" value={source} onChange={e=>{setSource(e.target.value);setPage(1);setSelected([]);}}><option value="">All sources</option>{sources.map(s=><option key={s}>{s}</option>)}</select></label><label className="ja-check-label"><input type="checkbox" checked={followUp} onChange={toggleFollowUp}/> Follow-up due</label><button className="ja-link-button" type="button" onClick={resetFilters}>Clear filters</button></div>}
     {!!selectedItems.length&&<div className="ja-bulk"><span>{selectedItems.length} selected</span><button type="button" className="ja-outline" onClick={()=>openModal({kind:"status",ids:selectedItems.map(a=>a.id),status:selectedItems[0].status})}>Update status</button><button type="button" className="ja-link-button" onClick={()=>setSelected([])}>Clear selection</button></div>}
     <div className="ja-table-wrap"><table className="ja-table"><thead><tr><th scope="col"><input type="checkbox" aria-label="Select all applications on this page" checked={allChecked} ref={el=>{if(el)el.indeterminate=!allChecked&&visible.some(a=>selected.includes(a.id));}} onChange={togglePageSelection}/></th><th scope="col">Company</th><th scope="col">Job role &amp; description</th><th scope="col">Contact</th><th scope="col">Status</th><th scope="col"><button type="button" className="ja-sort-head" onClick={()=>{setSort(s=>s==="newest"?"oldest":"newest");setPage(1);}}>Applied date <span>{sort==="newest"?"↓":"↑"}</span></button></th><th scope="col">Actions</th></tr></thead>
     <tbody>{visible.map((item,index)=><tr key={item.id}><td><input type="checkbox" aria-label={`Select ${item.company}`} checked={selected.includes(item.id)} onChange={()=>toggleSelection(item.id)}/></td><td><div className="ja-company"><Avatar item={item} index={index}/><div><Link title={item.company} to={applicationLink(item.id)}>{item.company}</Link><small>{[item.location,item.workMode].filter(Boolean).join(" · ")||"Location not added"}</small></div></div></td><td><div className="ja-role"><Link to={applicationLink(item.id)}>{item.title}</Link><small title={item.description}>{item.description||item.employment||"No description added"}</small></div></td><td><div className="ja-contact">{item.contact||item.contactEmail||item.contactPhone?<>{item.contact&&<strong>{item.contact}</strong>}{item.contactEmail||item.contactPhone?<RecruiterContactLinks item={item}/>:<small>{item.contactRole||"Recruiter"}</small>}</>:<span className="ja-muted">Not added</span>}</div></td><td><StatusChip status={item.status}/></td><td><div className="ja-date">{formatDate(item.appliedDate)}{item.followUp&&<small className={needsFollowUp(item)?"ja-due":""}><Clock3 size={11}/> {formatDate(item.followUp)}</small>}</div></td><td><RowActions item={item} onModal={openModal}/></td></tr>)}</tbody></table>
     {!visible.length&&<div className="ja-empty"><FileText size={27}/><h3>{items.length?"No matching applications":"No applications yet"}</h3><p>{items.length?"Try a different search or filter.":"Add your first application to start tracking it."}</p><button className="ja-outline" type="button" onClick={items.length?resetFilters:()=>openModal({kind:"edit",draft:blankApplication(),editing:false})}>{items.length?"Clear filters":"Add application"}</button></div>}</div>
     <footer className="ja-pagination"><span>{filtered.length?`Showing ${(activePage-1)*pageSize+1}–${Math.min(activePage*pageSize,filtered.length)} of ${filtered.length} applications`:"0 applications"}</span><div><button type="button" aria-label="Previous page" disabled={activePage===1} onClick={()=>setPage(activePage-1)}><ChevronLeft size={14}/></button>{Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-activePage)<=1).map(n=><button type="button" aria-current={activePage===n?"page":undefined} key={n} onClick={()=>setPage(n)}>{n}</button>)}<button type="button" aria-label="Next page" disabled={activePage===pages} onClick={()=>setPage(activePage+1)}><ChevronRight size={14}/></button></div></footer>
   </section></>}
   {modal?.kind==="edit"&&<ApplicationForm draft={modal.draft} editing={modal.editing} profiles={profiles} error={error} onChange={draft=>{setModal({...modal,draft});setError("");}} onSave={saveForm} onCancel={closeModal}/>}
   {modal?.kind==="status"&&<FormDialog headerTone="neutral" title="Update application status" description="Record the current stage of your application. Changes are added to its status history." submitLabel="Update status" onSubmit={saveStatus} onCancel={closeModal}><ApplicationStatusOptions value={modal.status} currentStatus={modal.ids.length===1?items.find(item=>item.id===modal.ids[0])?.status:undefined} onChange={status=>setModal({...modal,status})}/></FormDialog>}
   {modal?.kind==="followup"&&modalItem&&<FormDialog headerTone="neutral" title="Set follow-up" description={`Choose a date to follow up with ${modalItem.company}.`} submitLabel="Save follow-up" onSubmit={saveFollowUp} onCancel={closeModal}><TextField label="Follow-up date" type="date" value={modal.date} onChange={e=>setModal({...modal,date:e.target.value})} help="Clear the date to remove this reminder from the tracker."/></FormDialog>}
   {modal?.kind==="notes"&&modalItem&&<FormDialog headerTone="neutral" title="Personal notes" description={`Add or update notes for your application at ${modalItem.company}.`} submitLabel="Save notes" onSubmit={saveNotes} onCancel={closeModal}><TextAreaField label="Private notes" rows={6} value={modal.notes} onChange={e=>setModal({...modal,notes:e.target.value})} help="Record recruiter conversations, interview feedback or next steps."/></FormDialog>}
   {modal?.kind==="contact"&&modalItem&&<FormDialog headerTone="neutral" title={hasContact(modalItem)?"Edit recruiter contact":"Add recruiter contact"} description={`Manage the contact details for your application at ${modalItem.company}.`} submitLabel="Save contact" onSubmit={saveContact} onCancel={closeModal}>
     <div className="ja-form">
       <div className="ja-form-pair">
         <TextField label="Contact name" optional value={modal.draft.contact} onChange={e=>{setModal({...modal,draft:{...modal.draft,contact:e.target.value}});setError("");}}/>
         <TextField label="Contact role" optional value={modal.draft.contactRole} onChange={e=>{setModal({...modal,draft:{...modal.draft,contactRole:e.target.value}});setError("");}} placeholder="e.g. Talent acquisition"/>
         <TextField label="Email" optional type="email" value={modal.draft.contactEmail} onChange={e=>{setModal({...modal,draft:{...modal.draft,contactEmail:e.target.value}});setError("");}} placeholder="name@company.com"/>
         <TextField label="Phone" optional type="tel" value={modal.draft.contactPhone} onChange={e=>{setModal({...modal,draft:{...modal.draft,contactPhone:e.target.value}});setError("");}} placeholder="+91 XXXXX XXXXX" help="Include the country code when applicable."/>
       </div>
       {error&&<p className="ja-error" role="alert">{error}</p>}
     </div>
   </FormDialog>}
   {modal?.kind==="resume"&&modalItem&&<FormDialog headerTone="neutral" title="Resume used" description={`Select the resume you used for your application at ${modalItem.company}.`} submitLabel="Save resume" onSubmit={saveResume} onCancel={closeModal}>
     <SelectField label="Resume profile" value={modal.profileId} onChange={e=>{setModal({...modal,profileId:e.target.value});setError("");}}>
       <option value="">No resume linked</option>
       {profiles.map(profile=><option value={profile.id} key={profile.id}>{profile.name}</option>)}
       {modal.profileId&&!profiles.some(profile=>profile.id===modal.profileId)&&<option value={modal.profileId}>Unavailable profile</option>}
     </SelectField>
     {error&&<p className="ja-error" role="alert">{error}</p>}
   </FormDialog>}
   {modal?.kind==="delete"&&modalItem&&<ConfirmDialog title="Delete application?" confirmLabel="Delete application" onCancel={closeModal} onConfirm={remove}><p>{modalItem.title} at {modalItem.company} will be removed from your application tracker.</p></ConfirmDialog>}
   {modal?.kind==="prepare"&&modalItem&&<FormDialog headerTone="neutral" title="Prepare for this job" description={`Plan your preparation for ${modalItem.title} at ${modalItem.company}.`} submitLabel="Copy preparation prompt" onSubmit={()=>copyPreparation(modalItem)} onCancel={closeModal}><div className="ja-prep"><a className="ja-primary" style={{display:"inline-flex",alignItems:"center",gap:7,textDecoration:"none",alignSelf:"flex-start"}} href={"/designs/ask-ai/overview?job="+encodeURIComponent(modalItem.id)+"&variant=b"}><Sparkles size={15}/> Open in Ask AI <ArrowRight size={14}/></a><h3>Preparation checklist</h3><ul><li>Review the job requirements and identify your relevant skills.</li><li>Prepare examples of your work and measurable achievements.</li><li>Practice technical and behavioral interview questions.</li></ul><textarea aria-label="Preparation prompt" className="rk-control" rows={5} readOnly value={`Help me prepare for an interview for ${modalItem.title} at ${modalItem.company}.\nJob description: ${modalItem.description||"Not provided"}\nCreate a focused preparation plan covering core skills, technical topics, and relevant questions.`}/>{error&&<p className="ja-error" role="alert">{error}</p>}{toast==="Preparation prompt copied."&&<p role="status">{toast}</p>}</div></FormDialog>}
   {toast&&<div className="ja-toast" role="status">{toast}</div>}
 </div></ApplicationLayout>;
}

/** Design B: same page with the soft glow status cards. */
export function JobApplicationsGlowPage(){return <JobApplicationsPage statsVariant="glow"/>;}
/** Design C: soft glow status cards with plain counts. */
export function JobApplicationsGlowCountPage(){return <JobApplicationsPage statsVariant="glow-count"/>;}
