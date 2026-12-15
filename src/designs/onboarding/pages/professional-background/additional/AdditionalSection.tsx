import { useEffect,useState } from "react";
import { Award,FolderKanban,BookOpen,Trophy,HandHeart,Files,Layers,Plus,CalendarDays,ExternalLink,ArrowLeft,FileText } from "lucide-react";
import { ExpandableSectionCard } from "../../../../../design-system/components/ExpandableSectionCard";
import { AdditionalEntryCard } from "../../../../../design-system/components/AdditionalEntryCard";
import { ConfirmDialog } from "../../../../../design-system/components/ConfirmDialog";
import { InfoNote } from "../../../../../design-system/components/InfoNote";
import { Checkbox,TextField,TextAreaField } from "../../../../../design-system/forms/FormControls";
import { MonthYearField,TagInput } from "../../../../../design-system/forms/AdvancedFields";
import { useTestData } from "../../../../../test-data/store";
import { blankCertification,clean,complete,errors,format,index,parse,safeUrl,samples } from "./fixtures";
import type { Certification } from "./fixtures";
import "./additional.css";
const sections=[
 {id:"certifications",title:"Certifications",description:"Professional credentials and licenses",Icon:Award,tone:"info"},
 {id:"projects",title:"Projects",description:"Personal, professional and academic projects",Icon:FolderKanban,tone:"violet"},
 {id:"publications",title:"Publications",description:"Research, articles and published work",Icon:BookOpen,tone:"teal"},
 {id:"awards",title:"Awards & Honors",description:"Achievements and recognition",Icon:Trophy,tone:"warning"},
 {id:"volunteer",title:"Volunteer Experience",description:"Community involvement and contributions",Icon:HandHeart,tone:"error"},
];
let saved:Certification[]=[];let storedDraft:Certification|null=null;let expandedIds:string[]=[];
function status(c:Certification){
 if(c.noExpiry)return {label:"No expiration",tone:"info"};
 if(!complete(c.expiry))return null;
 const now=new Date();const end=index(c.expiry);const current=now.getFullYear()*12+now.getMonth()+1;
 return end<current?{label:"Expired",tone:"error"}:end-current<=2?{label:"Expiring soon",tone:"warning"}:{label:"Active",tone:"success"};
}
function CertificationCard({item,onEdit,onDelete}:{item:Certification;onEdit:()=>void;onDelete:()=>void}){
 const state=status(item);const hasDetails=!!(item.credentialId||item.skills.length||item.description);const hasUrl=safeUrl(item.url);
 const dates=[complete(item.issue)?"Issued "+format(item.issue):"",!item.noExpiry&&complete(item.expiry)?"Expires "+format(item.expiry):""].filter(Boolean);
 return <AdditionalEntryCard title={item.name} subtitle={item.issuer} onEdit={onEdit} onDelete={onDelete} metadata={dates.length?<span><CalendarDays size={14}/>{dates.join(" · ")}</span>:undefined} actions={state||hasUrl?<>{state&&<span className={"pb-cert-status pb-cert-"+state.tone}><i aria-hidden="true"/>{state.label}</span>}{hasUrl&&<a className="pb-cert-link" href={item.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14}/> View credential</a>}</>:undefined}>
 {hasDetails?<div className="pb-cert-details">
 {item.credentialId&&<div className="pb-cert-id"><small>Credential ID</small><strong>{item.credentialId}</strong></div>}
 {item.skills.length>0&&<section><h4><span className="pb-role-icon"><Layers size={18}/></span>Related skills</h4><div className="rk-tags">{item.skills.map(s=><span className="rk-tag" key={s}>{s}</span>)}</div></section>}
 {item.description&&<section><h4><span className="pb-role-icon pb-overview-icon"><FileText size={18}/></span>Description</h4><p>{item.description}</p></section>}
 </div>:null}
 </AdditionalEntryCard>;
}
export function AdditionalSection({onEditingChange}:{onEditingChange:(value:boolean)=>void}){
 const [entries,setEntries]=useState(saved);const [draft,setDraft]=useState(storedDraft);const [expanded,setExpanded]=useState(expandedIds);const [attempted,setAttempted]=useState(false);const [deleteTarget,setDeleteTarget]=useState<Certification|null>(null);
 function store(next:Certification[]){saved=next;setEntries(next);}
 function change(next:Certification|null){storedDraft=next;setDraft(next);}
 function expandCert(){expandedIds=[...new Set([...expandedIds,"certifications"])];setExpanded(expandedIds);}
 function open(item:Certification){setAttempted(false);change(item);}
 useEffect(()=>{onEditingChange(!!draft);},[draft,onEditingChange]);
 useEffect(()=>useTestData.getState().register("onboarding/professional-background",{
 run(action){setDeleteTarget(null);setAttempted(false);if(action==="populate")open({...samples()[0],id:draft?.id??crypto.randomUUID()});else{store(action==="samples"?samples():[]);change(null);if(action==="samples")expandCert();else{expandedIds=[];setExpanded([]);}}},
 importData(data){const result=parse(data);store(result.entries);change(result.draft);setAttempted(false);setDeleteTarget(null);expandCert();},
 exportData(){return {entries,draft};}
 }),[entries,draft]);
 function cancel(){if(window.confirm("Discard changes to this certification?"))change(null);}
 function save(){if(!draft)return;setAttempted(true);if(Object.values(errors(draft)).some(Boolean))return;const item=clean(draft);store(entries.some(c=>c.id===item.id)?entries.map(c=>c.id===item.id?item:c):[item,...entries]);change(null);expandCert();}
 if(draft){
 const update=<K extends keyof Certification,>(key:K,value:Certification[K])=>change({...draft,[key]:value});
 const err=errors(draft);const editing=entries.some(c=>c.id===draft.id);
 return <form className="pb-form" id="certification-form" noValidate onSubmit={e=>{e.preventDefault();save();}}>
 <div className="pb-form-heading"><span className="pb-cert-form-icon"><Award size={24}/></span><div><h2>{editing?"Edit Certification":"Add Certification"}</h2><p>Add your professional certifications and credentials.</p></div></div>
 <TextField label="Certification name" required value={draft.name} onChange={e=>update("name",e.target.value)} error={attempted?err.name||undefined:undefined} placeholder="e.g. AWS Certified Developer – Associate"/>
 <TextField label="Issuing organization" required value={draft.issuer} onChange={e=>update("issuer",e.target.value)} error={attempted?err.issuer||undefined:undefined} placeholder="e.g. Amazon Web Services"/>
 <div className="pb-pair"><MonthYearField label="Issue date (Optional)" value={draft.issue} onChange={v=>update("issue",v)} error={attempted?err.issue||undefined:undefined}/><MonthYearField label="Expiration date (Optional)" value={draft.expiry} onChange={v=>update("expiry",v)} disabled={draft.noExpiry} disabledLabel="Does not expire" futureYears={20} error={attempted?err.expiry||undefined:undefined}/></div>
 <Checkbox checked={draft.noExpiry} onChange={e=>update("noExpiry",e.target.checked)}>This certification does not expire</Checkbox><hr/>
 <div className="pb-pair"><TextField label="Credential ID" optional value={draft.credentialId} onChange={e=>update("credentialId",e.target.value)} placeholder="Enter credential ID"/><TextField label="Credential URL" optional value={draft.url} onChange={e=>update("url",e.target.value)} error={attempted?err.url||undefined:undefined} placeholder="https://..." type="url"/></div>
 <TagInput label="Related skills" optional values={draft.skills} onChange={v=>update("skills",v)}/>
 <TextAreaField label="Description" optional rows={3} value={draft.description} onChange={e=>update("description",e.target.value)} placeholder="Add relevant information about your certification."/>
 <div className="pb-cert-form-actions"><button type="button" className="ob-form-back" onClick={cancel}><ArrowLeft size={18}/> Back</button><div><button type="button" className="ob-form-back" onClick={cancel}>Cancel</button><button type="submit" className="ob-form-next">{editing?"Save changes":"Save certification"}</button></div></div>
 </form>;
 }
 return <div className="pb-additional">
 <div className="pb-section-heading"><div><h2>Additional Information</h2><p>Enhance your career profile with achievements, credentials and contributions.</p></div></div>
 <div className="pb-additional-summary"><div><span><Files size={18}/></span><div><strong>{entries.length}</strong><small>Total entries</small></div></div><div><span><Layers size={18}/></span><div><strong>{entries.length?1:0}</strong><small>Sections added</small></div></div></div>
 {sections.map(({id,title,description,Icon,tone})=><ExpandableSectionCard key={id} title={title} description={description} icon={<span className={"pb-additional-icon pb-additional-"+tone}><Icon size={22}/></span>} count={id==="certifications"?entries.length:0} open={expanded.includes(id)} onToggle={()=>{expandedIds=expanded.includes(id)?expanded.filter(v=>v!==id):[...expanded,id];setExpanded(expandedIds);}}>
 {id==="certifications"?<>{entries.length?entries.map(item=><CertificationCard key={item.id} item={item} onEdit={()=>open(item)} onDelete={()=>setDeleteTarget(item)}/>):<div className="pb-additional-empty"><Award size={28}/><strong>No certifications added yet</strong><small>Add relevant credentials to strengthen your profile.</small></div>}<button className="pb-additional-add" type="button" onClick={()=>open(blankCertification())}><Plus size={18}/> Add certification</button></>:<div className="pb-additional-empty"><Icon size={28}/><strong>No entries added yet</strong><small>This subsection is pending its design review.</small></div>}
 </ExpandableSectionCard>)}
 <InfoNote tone="info">These sections are optional. You can always add more information from <strong>My Profile</strong>.</InfoNote>
 {deleteTarget&&<ConfirmDialog title="Delete certification?" confirmLabel="Delete certification" onCancel={()=>setDeleteTarget(null)} onConfirm={()=>{store(entries.filter(c=>c.id!==deleteTarget.id));setDeleteTarget(null);}}><p><strong>{deleteTarget.name}</strong> will be removed from your profile.</p></ConfirmDialog>}
 </div>;
}
