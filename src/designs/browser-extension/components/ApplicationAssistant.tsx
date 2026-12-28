import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Copy, FileText, Info, Mail, Pencil, Sparkles } from "lucide-react";
import { FormDialog } from "../../../design-system/components/FormDialog";
import type { CareerProfile } from "../../resume-studio/resume.types";
import { localDate, validWebUrl } from "../../job-applications/application-data";
import type { ExtensionJob } from "../extension.types";
import { profileSkills } from "../extension-data";

type Capability="supported"|"partial"|"manual";
type Method="auto"|"manual";
type Props={job:ExtensionJob;profile?:CareerProfile;onClose:()=>void;onReview:()=>void;onResume:()=>void;onCover:()=>void;onTrack:()=>void;tracked:boolean};

export function ApplicationAssistant({job,profile,onClose,onReview,onResume,onCover,onTrack,tracked}:Props){
  const [capability,setCapability]=useState<Capability>("supported");
  const [preview,setPreview]=useState(false);
  const [message,setMessage]=useState("");
  const [copyText,setCopyText]=useState("");
  const [answer,setAnswer]=useState(false);
  const [answerText,setAnswerText]=useState<string|null>(null);
  const personal=profile?.sections.find(s=>s.kind==="personal")?.records[0]?.values;
  const work=profile?.sections.filter(s=>s.kind==="experience").flatMap(s=>s.records.map(r=>[r.values.title,r.values.organization].filter(Boolean).join(" · ")).filter(Boolean)).join("\n");
  const education=profile?.sections.filter(s=>s.kind==="education").flatMap(s=>s.records.map(r=>[r.values.title,r.values.organization].filter(Boolean).join(" · ")).filter(Boolean)).join("\n");
  const fields=[{label:"Full name",value:personal?.name??""},{label:"Email",value:personal?.email??""},{label:"Phone",value:personal?.phone??""},{label:"Work experience",value:work??""},{label:"Education",value:education??""}];
  const supportedFields=capability==="supported"?fields:capability==="partial"?fields.slice(0,3):[];
  const available= supportedFields.filter(f=>f.value.trim());
  const url=validWebUrl(job.url);
  const profileCopy=fields.filter(f=>f.value.trim()).map(f=>f.label+": "+f.value).join("\n\n");
  const answerDraft=profile?["Why are you interested in this role?","I am interested in exploring the "+job.title+" role at "+job.company+".","", "What relevant skills do you bring?",profileSkills(profile).length?"My career profile lists "+profileSkills(profile).slice(0,8).join(", ")+".":"[Add your relevant skills.]"].join("\n"):"";
  async function copy(value:string){setCopyText(value);setMessage("");try{await navigator.clipboard.writeText(value);setMessage("Copied to clipboard.");}catch{setMessage("Clipboard unavailable. Select and copy the text below.");}}
  function continueToJob(){if(url){window.open(url,"_blank","noopener,noreferrer");setMessage("Opening job link. Submit on the company site, then return to track it.");}else onReview();}
  return <FormDialog title="Apply for this job" description="Prepare your application with ResKit." titleIcon={<ClipboardList size={23}/>} headerTone="neutral" submitLabel={capability==="manual"||preview?(url?"Open job website":"Add job link"):"Preview auto-fill"} submitDisabled={capability!=="manual"&&!preview&&!profile} onSubmit={()=>{if(capability==="manual"||preview)continueToJob();else setPreview(true);}} onCancel={onClose}>
    <div className="exa-body">
      <div className="exa-job"><span className="exa-avatar">{job.company.split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join("")}</span><div><strong>{job.title}</strong><p>{job.company}{job.location?" · "+job.location:""}</p></div><button type="button" className="exa-icon-button" onClick={onReview} aria-label="Edit captured job details"><Pencil size={15}/></button></div>
      <div className="exa-profile"><FileText size={19}/><div><span>Selected career profile</span><strong>{profile?.name??"No profile selected"}</strong></div></div>
      <div className="exa-scenario"><label>Preview website capability</label><div className="exa-switch" role="group" aria-label="Preview website capability">{(["supported","partial","manual"] as const).map(mode=><button key={mode} type="button" aria-pressed={capability===mode} onClick={()=>{setCapability(mode);setPreview(false);setMessage("");setCopyText("");setAnswer(false);setAnswerText(null);}}>{mode==="supported"?"Supported":mode==="partial"?"Partial":"Manual"}</button>)}</div><small>Design preview only — no live website detection or form filling.</small></div>
      <section className={"exa-capability "+capability}>
        <div className="exa-cap-title"><span className="exa-cap-icon">{capability==="manual"?<ClipboardList size={21}/>:capability==="partial"?<Info size={21}/>:<Sparkles size={21}/>}</span><div><h3>{capability==="supported"?"Auto-fill available":capability==="partial"?"Some fields supported":"Manual application required"}</h3><p>{capability==="supported"?"Preview how your profile could populate recognized fields.":capability==="partial"?"Preview available fields and complete the remaining information yourself.":"Prepare your documents and copy your details to the company website."}</p></div></div>
        {capability!=="manual"&&<><div className="exa-field-list">{fields.map(f=>{const included=supportedFields.includes(f)&&!!f.value.trim();return <div key={f.label}><span>{included?<Check size={15}/>:<Info size={15}/>} {f.label}</span><b className={included?"ready":"required"}>{included?"Available":!f.value.trim()?"Not in profile":"Manual"}</b></div>})}</div><small>{available.length} of {fields.length} fields available in this preview.</small></>}
        {preview&&<div className="exa-preview" role="status"><strong>Auto-fill preview</strong><p>Nothing has been entered on an employer website.</p>{available.length?available.map(f=><div key={f.label}><span>{f.label}</span><strong>{f.value}</strong></div>):<p>No profile details available.</p>}<p>Review and complete any remaining fields before submitting.</p></div>}
      </section>
      {(capability!=="supported"||preview)&&<section className="exa-tools">
        <h3>Application tools</h3>
        <button type="button" disabled={!profile} onClick={onResume}><FileText size={17}/><span><strong>Prepare tailored resume</strong><small>Create a separate draft to review and export</small></span><ChevronRight size={16}/></button>
        <button type="button" disabled={!profile} onClick={onCover}><Mail size={17}/><span><strong>Prepare cover letter</strong><small>Review and copy a draft</small></span><ChevronRight size={16}/></button>
        <button type="button" disabled={!profileCopy} onClick={()=>copy(profileCopy)}><Copy size={17}/><span><strong>Copy profile information</strong><small>Use your existing career information</small></span><ChevronRight size={16}/></button>
        <button type="button" disabled={!profile} onClick={()=>{setAnswer(v=>!v);setCopyText("");setMessage("");}}><Pencil size={17}/><span><strong>Draft application answers</strong><small>Review a starting point for common questions</small></span><ChevronDown size={16}/></button>
        {answer&&<div className="exa-answer"><textarea aria-label="Draft application answers" value={answerText??answerDraft} onChange={e=>setAnswerText(e.target.value)}/><button type="button" onClick={()=>copy(answerText??answerDraft)}><Copy size={14}/> Copy answers</button></div>}
        {!answer&&copyText&&<textarea className="exa-copy" aria-label="Profile information to copy" readOnly value={copyText}/>}
      </section>}
      {message&&<p className="exa-status" role="status">{message}</p>}
      {!tracked&&<button type="button" className="exa-track-link" onClick={onTrack}>Already applied? Track application <ArrowRight size={15}/></button>}
      <div className="exa-help"><Info size={16}/><span>ResKit does not submit applications automatically. Review every field on the employer website, then track your application.</span></div>
    </div>
  </FormDialog>;
}

const monthName=(date:Date)=>date.toLocaleDateString("en-GB",{month:"long",year:"numeric"});
const prettyDate=(date:string)=>new Date(date+"T12:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
export function TrackingForm({job,date,method,onDate,onMethod}:{job:ExtensionJob;date:string;method:Method;onDate:(date:string)=>void;onMethod:(method:Method)=>void}){
  const today=localDate();
  const [calendar,setCalendar]=useState(false);
  const [month,setMonth]=useState(()=>new Date((date||today).slice(0,7)+"-01T12:00:00"));
  const [draft,setDraft]=useState(date||today);
  const year=month.getFullYear(),m=month.getMonth();
  const offset=(new Date(year,m,1).getDay()+6)%7;
  const days=Array.from({length:Math.ceil((offset+new Date(year,m+1,0).getDate())/7)*7},(_,i)=>new Date(year,m,1-offset+i,12));
  function openCalendar(){if(!calendar){setMonth(new Date((date||today).slice(0,7)+"-01T12:00:00"));setDraft(date||today);}setCalendar(v=>!v);}
  return <div className="exa-body exa-tracking">
    <div className="exa-job"><span className="exa-avatar sage"><BriefcaseBusiness size={21}/></span><div><strong>{job.title}</strong><p>{job.company}{job.workMode?" · "+job.workMode:""}</p></div></div>
    <div className="exa-applied"><span>Application status</span><strong><Check size={14}/> Applied</strong></div>
    <div className="exa-date"><label>Applied date <span>*</span></label><div className="exa-date-row"><button type="button" aria-label="Choose applied date" aria-expanded={calendar} onClick={openCalendar}><span>{date?prettyDate(date):"Select date"}</span><CalendarDays size={17}/></button><button type="button" onClick={()=>{onDate(today);setDraft(today);setCalendar(false);}}>Today</button></div>
      {calendar&&<div className="exa-calendar" role="group" aria-label="Applied date calendar">
        <div className="exa-cal-head"><button type="button" aria-label="Previous month" onClick={()=>setMonth(new Date(year,m-1,1,12))}><ChevronLeft size={18}/></button><strong>{monthName(month)}</strong><button type="button" aria-label="Next month" disabled={localDate(new Date(year,m+1,1))>today} onClick={()=>setMonth(new Date(year,m+1,1,12))}><ChevronRight size={18}/></button></div>
        <div className="exa-cal-grid">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=><span key={day}>{day}</span>)}{days.map(day=>{const value=localDate(day);return <button type="button" key={value} disabled={value>today} aria-label={prettyDate(value)} aria-pressed={draft===value} data-outside={day.getMonth()!==m} data-today={value===today} onClick={()=>setDraft(value)}>{day.getDate()}</button>})}</div>
        <div className="exa-cal-foot"><span>{prettyDate(draft)}</span><button type="button" onClick={()=>{onDate(draft);setCalendar(false);}}>Apply date</button></div>
      </div>}
    </div>
    <fieldset className="exa-method"><legend>Application method</legend>{([{value:"auto",label:"Applied using ResKit auto-fill",icon:Sparkles},{value:"manual",label:"Applied manually",icon:ClipboardList}] as const).map(item=><label key={item.value} data-checked={method===item.value}><input type="radio" name="application-method" value={item.value} checked={method===item.value} onChange={()=>onMethod(item.value)}/><item.icon size={17}/><span>{item.label}</span></label>)}</fieldset>
    <div className="exa-help"><Info size={16}/><span>Job details are populated from this captured job. You can edit them later in Applications.</span></div>
  </div>;
}
