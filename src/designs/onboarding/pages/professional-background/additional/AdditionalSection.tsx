import { useEffect,useState } from "react";
import { Award,FolderKanban,BookOpen,Trophy,HandHeart,Files,Layers,Plus,CalendarDays,ExternalLink,FileText } from "lucide-react";
import { ExpandableSectionCard } from "../../../../../design-system/components/ExpandableSectionCard";
import { FormDialog } from "../../../../../design-system/components/FormDialog";
import { AdditionalEntryCard } from "../../../../../design-system/components/AdditionalEntryCard";
import { ConfirmDialog } from "../../../../../design-system/components/ConfirmDialog";
import { InfoNote } from "../../../../../design-system/components/InfoNote";
import { Checkbox,TextField,TextAreaField } from "../../../../../design-system/forms/FormControls";
import { MonthYearField,TagInput } from "../../../../../design-system/forms/AdvancedFields";
import { useTestData } from "../../../../../test-data/store";
import { complete,format,index,safeUrl } from "./fixtures";
import { blankEntry,cleanEntry,entryErrors,groupLabels,parseAdditional,sampleEntries } from "./additionalData";
import type { Entry,Group } from "./additionalData";
import { OtherEntryFields,OtherSavedCard } from "./OtherEntryFields";
import type { Certification } from "./fixtures";
import "./additional.css";
const sections=[
 {id:"certifications",title:"Certifications",description:"Professional credentials and licenses",Icon:Award,tone:"info"},
 {id:"projects",title:"Projects",description:"Personal, professional and academic projects",Icon:FolderKanban,tone:"violet"},
 {id:"publications",title:"Publications",description:"Research, articles and published work",Icon:BookOpen,tone:"teal"},
 {id:"awards",title:"Awards & Honors",description:"Achievements and recognition",Icon:Trophy,tone:"warning"},
 {id:"volunteer",title:"Volunteer Experience",description:"Community involvement and contributions",Icon:HandHeart,tone:"error"},
] as const;
let saved:Entry[]=[];let storedDraft:Entry|null=null;let expandedIds:Group[]=[];let activeGroup:Group="certifications";
function status(c:Certification){
 if(c.noExpiry)return {label:"No expiration",tone:"info"};
 if(!complete(c.expiry))return null;
 const now=new Date();const end=index(c.expiry);const current=now.getFullYear()*12+now.getMonth()+1;
 return end<current?{label:"Expired",tone:"error"}:end-current<=2?{label:"Expiring soon",tone:"warning"}:{label:"Active",tone:"success"};
}
function CertificationCard({item,number,onEdit,onDelete}:{item:Certification;number:number;onEdit:()=>void;onDelete:()=>void}){
 const state=status(item);const hasDetails=!!(item.credentialId||item.skills.length||item.description);const hasUrl=safeUrl(item.url);
 const dates=[complete(item.issue)?"Issued "+format(item.issue):"",!item.noExpiry&&complete(item.expiry)?"Expires "+format(item.expiry):""].filter(Boolean);
 return <AdditionalEntryCard number={number} title={item.name} subtitle={item.issuer} onEdit={onEdit} onDelete={onDelete} metadata={dates.length?<span><CalendarDays size={14}/>{dates.join(" · ")}</span>:undefined} actions={state||hasUrl?<>{state&&<span className={"pb-cert-status pb-cert-"+state.tone}><i aria-hidden="true"/>{state.label}</span>}{hasUrl&&<a className="pb-cert-link" href={item.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/> View credential</a>}</>:undefined}>
 {hasDetails?<div className="pb-cert-details">
 {item.credentialId&&<div className="pb-cert-id"><small>Credential ID</small><strong>{item.credentialId}</strong></div>}
 {item.skills.length>0&&<section><h4><span className="pb-role-icon"><Layers size={18}/></span>Related skills</h4><div className="rk-tags">{item.skills.map(s=><span className="rk-tag" key={s}>{s}</span>)}</div></section>}
 {item.description&&<section><h4><span className="pb-role-icon pb-overview-icon"><FileText size={18}/></span>Description</h4><p>{item.description}</p></section>}
 </div>:null}
 </AdditionalEntryCard>;
}
export function AdditionalSection({onEditingChange}:{onEditingChange:(value:boolean)=>void}){
 const [entries,setEntries]=useState(saved);const [draft,setDraft]=useState(storedDraft);const [expanded,setExpanded]=useState(expandedIds);const [attempted,setAttempted]=useState(false);const [deleteTarget,setDeleteTarget]=useState<Entry|null>(null);
 function store(next:Entry[]){saved=next;setEntries(next);}
 function change(next:Entry|null){storedDraft=next;setDraft(next);}
 function expand(group:Group){expandedIds=[...new Set([...expandedIds,group])];setExpanded(expandedIds);activeGroup=group;}
 function open(item:Entry){setAttempted(false);change(item);expand(item.group);}
 useEffect(()=>{onEditingChange(!!draft);},[draft,onEditingChange]);
 useEffect(()=>useTestData.getState().register("onboarding/professional-background",{
 run(action){
 setDeleteTarget(null);setAttempted(false);
 if(action==="populate"){const group=draft?.group??activeGroup;const example=sampleEntries().find(e=>e.group===group);if(example)open({...example,id:draft?.id??crypto.randomUUID()});}
 else{const next=action==="samples"?sampleEntries():[];store(next);change(null);expandedIds=action==="samples"?["certifications","projects","publications","awards","volunteer"]:[];setExpanded(expandedIds);}
 },
 importData(data){const result=parseAdditional(data);store(result.entries);change(result.draft);setAttempted(false);setDeleteTarget(null);expandedIds=[...new Set(result.entries.map(e=>e.group))];setExpanded(expandedIds);if(result.draft)expand(result.draft.group);},
 exportData(){return {entries,draft};}
 }),[entries,draft]);
 function cancel(){if(!draft)return;const original=entries.find(c=>c.id===draft.id)??{...blankEntry(draft.group),id:draft.id};if(JSON.stringify(original)===JSON.stringify(draft)||window.confirm("Discard unsaved changes?"))change(null);}
 function save(){if(!draft)return;setAttempted(true);if(Object.values(entryErrors(draft)).some(Boolean))return;const item=cleanEntry(draft);store(entries.some(c=>c.id===item.id)?entries.map(c=>c.id===item.id?item:c):[item,...entries]);change(null);expand(item.group);}
 function renderDialog(){
 if(!draft)return null;
 const err=entryErrors(draft);const editing=entries.some(c=>c.id===draft.id);
 if(draft.group!=="certifications")return <FormDialog title={(editing?"Edit ":"Add ")+groupLabels[draft.group]} description="Add relevant information to strengthen your career profile." submitLabel={editing?"Save changes":"Save "+groupLabels[draft.group].toLowerCase()} onSubmit={save} onCancel={cancel}><OtherEntryFields item={draft} onChange={change} errors={attempted?err:{}}/></FormDialog>;
 const update=<K extends keyof Certification,>(key:K,value:Certification[K])=>change({...draft,[key]:value});
 return <FormDialog title={editing?"Edit Certification":"Add Certification"} description="Add your professional certifications and credentials." submitLabel={editing?"Save changes":"Save certification"} onSubmit={save} onCancel={cancel}>
 <TextField label="Certification name" required value={draft.name} onChange={e=>update("name",e.target.value)} error={attempted?err.name||undefined:undefined} placeholder="e.g. AWS Certified Developer – Associate"/>
 <TextField label="Issuing organization" required value={draft.issuer} onChange={e=>update("issuer",e.target.value)} error={attempted?err.issuer||undefined:undefined} placeholder="e.g. Amazon Web Services"/>
 <div className="pb-pair"><MonthYearField label="Issue date (Optional)" value={draft.issue} onChange={v=>update("issue",v)} error={attempted?err.issue||undefined:undefined}/><MonthYearField label="Expiration date (Optional)" value={draft.expiry} onChange={v=>update("expiry",v)} disabled={draft.noExpiry} disabledLabel="Does not expire" futureYears={20} error={attempted?err.expiry||undefined:undefined}/></div>
 <Checkbox checked={draft.noExpiry} onChange={e=>update("noExpiry",e.target.checked)}>This certification does not expire</Checkbox><hr/>
 <div className="pb-pair"><TextField label="Credential ID" optional value={draft.credentialId} onChange={e=>update("credentialId",e.target.value)} placeholder="Enter credential ID"/><TextField label="Credential URL" optional value={draft.url} onChange={e=>update("url",e.target.value)} error={attempted?err.url||undefined:undefined} placeholder="https://..." type="url"/></div>
 <TagInput label="Related skills" optional values={draft.skills} onChange={v=>update("skills",v)}/>
 <TextAreaField label="Description" optional rows={3} value={draft.description} onChange={e=>update("description",e.target.value)} placeholder="Add relevant information about your certification."/>
 </FormDialog>;
 }
 return <div className="pb-additional">
 <div className="pb-section-heading"><div><h2>Additional Information</h2><p>Enhance your career profile with achievements, credentials and contributions.</p></div></div>
 <div className="pb-additional-summary"><div><span><Files size={18}/></span><div><strong>{entries.length}</strong><small>Total entries</small></div></div><div><span><Layers size={18}/></span><div><strong>{new Set(entries.map(e=>e.group)).size}</strong><small>Sections added</small></div></div></div>
 {sections.map(({id,title,description,Icon,tone})=>{
 const groupEntries=entries.filter(e=>e.group===id);
 const addLabel="Add "+groupLabels[id].toLowerCase();
 return <ExpandableSectionCard key={id} title={title} description={description} icon={<span className={"pb-additional-icon pb-additional-"+tone}><Icon size={22}/></span>} count={groupEntries.length} open={expanded.includes(id)} onToggle={()=>{activeGroup=id;expandedIds=expanded.includes(id)?expanded.filter(v=>v!==id):[...expanded,id];setExpanded(expandedIds);}}>
 {groupEntries.length?groupEntries.map((item,i)=>item.group==="certifications"?<CertificationCard key={item.id} item={item} number={i+1} onEdit={()=>open(item)} onDelete={()=>setDeleteTarget(item)}/>:<OtherSavedCard key={item.id} item={item} number={i+1} onEdit={()=>open(item)} onDelete={()=>setDeleteTarget(item)}/>):<div className="pb-additional-empty" data-design-id="additional-empty-state"><span className={"pb-additional-empty-icon pb-additional-"+tone}><Icon size={30} aria-hidden="true"/></span><div className="pb-additional-empty-copy"><strong>No {title.toLowerCase()} added yet</strong><small>Add relevant details to strengthen your profile.</small></div><button className="ob-form-next pb-additional-empty-action" type="button" onClick={()=>open(blankEntry(id))}><Plus size={18}/> {addLabel}</button></div>}
 {groupEntries.length>0&&<button className="pb-additional-add" type="button" onClick={()=>open(blankEntry(id))}><Plus size={18}/> {addLabel}</button>}
 </ExpandableSectionCard>;
 })}
 <InfoNote tone="info">These sections are optional. You can always add more information from <strong>My Profile</strong>.</InfoNote>
 {renderDialog()}
 {deleteTarget&&<ConfirmDialog title={"Delete "+groupLabels[deleteTarget.group].toLowerCase()+"?"} confirmLabel="Delete" onCancel={()=>setDeleteTarget(null)} onConfirm={()=>{store(entries.filter(c=>c.id!==deleteTarget.id));setDeleteTarget(null);}}><p><strong>{deleteTarget.name}</strong> will be removed from your profile.</p></ConfirmDialog>}
 </div>;
}
