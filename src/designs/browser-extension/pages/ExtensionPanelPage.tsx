import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowRight, Bookmark, BriefcaseBusiness, CalendarClock, Check, ChevronDown, ChevronUp, FileText, Layers, Mail, MapPin, RefreshCw, Sparkles, Target, UserRound, X, Monitor, CircleMinus, Pencil, Banknote, ExternalLink, GraduationCap, BellRing, TextSelect } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { TextAreaField, TextField } from "../../../design-system/forms/FormControls";
import { readStudioProfiles, readStudioResume, createStudioProfile, studioBuilderPath } from "../../resume-studio/resume-store";
import { blankApplication, applicationPath, localDate, validWebUrl } from "../../job-applications/application-data";
import { readApplications, saveApplications } from "../../job-applications/application-store";
import { analyzeJob, coverLetterDraft, splitSkills, tailorSections } from "../extension-data";
import { readExtension, saveExtension } from "../extension-store";
import type { ExtensionJob } from "../extension.types";
import "../extension-panel.css";

type Modal = {kind:"review"; draft:ExtensionJob; skillsText:string} | {kind:"cover"; text:string} | {kind:"resume"} | {kind:"track";date:string};
const scoreTone=(score:number|null)=>score===null?"neutral":score>=75?"strong":score>=50?"moderate":"low";
const scoreLabel=(score:number|null)=>score===null?"Insufficient details":score>=75?"Strong match":score>=50?"Partial match":"Limited match";
const findApplication=(job:ExtensionJob)=>readApplications().find(a=>a.id==="extension-"+job.id||(!!job.url&&a.jobUrl===job.url));

export function ExtensionPanelPage({embedded=false,onOpenResume}:{embedded?:boolean;onOpenResume?:(intent:"resume"|"cover")=>void}={}){
  const navigate=useNavigate();
  const [state,setState]=useState(readExtension);
  const [profiles,setProfiles]=useState(readStudioProfiles);
  const [modal,setModal]=useState<Modal|null>(null);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [expanded,setExpanded]=useState(false);
  const [closed,setClosed]=useState(false);
  const [remind,setRemind]=useState(false);
  const job=state.job;
  const profile=profiles.find(p=>p.id===state.profileId)??profiles[0];
  const insights=profile?analyzeJob(job,profile):null;
  const saved=state.savedJobs.some(j=>j.id===job.id);
  const tracked=findApplication(job);
  const score=insights?.score??null;
  const tone=scoreTone(score);
  const total=(insights?.matched.length??0)+(insights?.missing.length??0);
  useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(""),4500);return()=>clearTimeout(timer);},[notice]);
  function persist(next:typeof state,message?:string){const ok=saveExtension(next);setState(next);if(message)setNotice(ok?message:message+" (this session only)");}
  function open(next:Modal){setError("");setModal(next);}
  function finish(){setError("");setModal(null);}
  function refresh(){setProfiles(readStudioProfiles());setNotice("Career profile refreshed. Match recalculated.");}
  function toggleSave(){persist({...state,savedJobs:saved?state.savedJobs.filter(j=>j.id!==job.id):[...state.savedJobs,job]},saved?"Job removed from saved jobs.":"Job saved.");}
  function updateReview(key:keyof ExtensionJob,value:string){if(modal?.kind==="review")setModal({...modal,draft:{...modal.draft,[key]:value}});}
  async function submit(){
    if(!modal)return;
    if(modal.kind==="review"){
      const draft=modal.draft;
      if(!draft.title.trim()||!draft.company.trim()){setError("Enter the job title and company.");return;}
      if(draft.url.trim()&&!validWebUrl(draft.url)){setError("Enter a valid HTTP or HTTPS job link.");return;}
      if(draft.minExperience.trim()&&(!Number.isFinite(Number(draft.minExperience))||Number(draft.minExperience)<0)){setError("Enter a valid minimum experience in years.");return;}
      const updated={...draft,title:draft.title.trim(),company:draft.company.trim(),url:validWebUrl(draft.url),requiredSkills:splitSkills(modal.skillsText)};
      persist({...state,job:updated,savedJobs:state.savedJobs.map(j=>j.id===updated.id?updated:j)},"Job details updated. Match recalculated.");finish();
    }else if(modal.kind==="cover"){
      try{await navigator.clipboard.writeText(modal.text);setNotice("Cover letter copied.");finish();}catch{setError("Clipboard is unavailable. Select and copy the draft manually.");}
    }else if(modal.kind==="resume"&&profile&&insights){
      const base=job.title+" · "+job.company;
      let name=base;let n=2;while(readStudioProfiles().some(p=>p.name.toLowerCase()===name.toLowerCase()))name=base+" ("+(n++)+")";
      const source={...profile,sections:tailorSections(profile.sections,insights.matched)};
      const result=createStudioProfile(name,source,{...readStudioResume(profile).document,sections:source.sections});
      finish();navigate(studioBuilderPath(result.id));
    }else if(modal.kind==="track"){
      if(!modal.date||modal.date>localDate()){setError("Enter an application date that is not in the future.");return;}
      if(findApplication(job)){setNotice("This job is already tracked.");finish();return;}
      const entry={...blankApplication(),id:"extension-"+job.id,company:job.company,title:job.title,description:job.description,location:job.location,workMode:job.workMode,employment:job.employment,source:job.source,jobUrl:job.url,appliedDate:modal.date,history:[{status:"applied" as const,at:modal.date+"T12:00:00"}]};
      const ok=saveApplications([entry,...readApplications()]);setNotice(ok?"Application added to your tracker.":"Application added for this session.");finish();
    }
  }
  const initials=job.company.split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join("");
  const jobFacts=[{icon:MapPin,tone:"blue",label:"Location",value:job.location},{icon:Monitor,tone:"sage",label:"Work mode",value:job.workMode},{icon:BriefcaseBusiness,tone:"slate",label:"Employment",value:job.employment},{icon:CalendarClock,tone:"gold",label:"Experience",value:job.minExperience.trim()?job.minExperience+"+ years":""},...(job.salary?[{icon:Banknote,tone:"sage",label:"Salary",value:job.salary}]:[])];
  const metrics=[
    {label:"Skills match",icon:Layers,value:total?insights!.matched.length+" of "+total+" skills":"Not specified",tone:total?(insights!.matched.length===total?"good":"partial"):"neutral"},
    {label:"Experience",icon:CalendarClock,value:insights?.experienceYears===null||insights?.experienceYears===undefined?"Not available":insights.experienceYears+" yrs recorded"+(job.minExperience.trim()?" / "+job.minExperience+"+ required":""),tone:insights?.experienceResult==="meets"?"good":insights?.experienceResult==="partial"?"partial":"neutral"},
    {label:"Role alignment",icon:Target,value:insights?.roleResult==="strong"?"Strong title match":insights?.roleResult==="partial"?"Partial title match":insights?.roleResult==="not-found"?"No title match":"Not available",tone:insights?.roleResult==="strong"?"good":insights?.roleResult==="partial"?"partial":insights?.roleResult==="not-found"?"missing":"neutral"},
  ];
  if(closed&&!embedded)return <div className="ex-shell ex-closed"><button className="ex-primary" onClick={()=>setClosed(false)}>Open ResKit <ArrowRight size={16}/></button></div>;
  return <div className={"ex-shell"+(embedded?" ex-embedded":"")} data-design-id="extension-panel">
    {!embedded&&<header className="ex-header">
      <div className="ex-brand"><span className="ex-brand-mark">R</span><div><strong>ResKit</strong><small>Job insights</small></div></div>
      <div className="ex-header-actions"><button title="Refresh career profile" aria-label="Refresh career profile" onClick={refresh}><RefreshCw size={17}/></button><button title="Close panel" aria-label="Close panel" onClick={()=>setClosed(true)}><X size={19}/></button></div>
    </header>}
    <main className="ex-content">
      {embedded&&notice&&<div className="ex-notice" role="status">{notice}</div>}
      <section className="ex-job">
        <div className="ex-job-top"><div className="ex-company-avatar">{initials}</div><div className="ex-company-name">{job.company}</div><button className={"ex-save "+(saved?"ex-saved":"")} aria-pressed={saved} onClick={toggleSave}><Bookmark size={15} fill={saved?"currentColor":"none"}/>{saved?"Saved":"Save job"}</button></div>
        <h1>{job.title}</h1>
        <div className="ex-facts">{jobFacts.map(f=><div key={f.label} className="ex-fact"><span className={"ex-fact-icon "+f.tone}><f.icon size={15}/></span><div><small>{f.label}</small><strong>{f.value||"Not provided"}</strong></div></div>)}</div>
        <div className="ex-source"><span><span className="ex-source-dot"/>{job.source||"Manual entry"} · Demo data</span><button onClick={()=>open({kind:"review",draft:{...job},skillsText:job.requiredSkills.join(", ")})}><Pencil size={13}/> Review details</button></div>
        {embedded&&<div className="ex-source ex-source-alt"><span>Details look wrong?</span><button onClick={()=>setNotice("Select the job text on the page, then press Use selection.")}><TextSelect size={13}/> Select job text</button></div>}
      </section>
      <section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon sage"><Sparkles size={17}/></span>Job match insights</h2>
        <div className="ex-card-body">
          <label className="ex-profile"><span><UserRound size={14}/> Career profile</span><select aria-label="Career profile" value={profile?.id??""} onChange={e=>persist({...state,profileId:e.target.value})}>{profiles.length?profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>):<option value="">No career profile</option>}</select></label>
          <div className={"ex-score "+tone}>
            <div className="ex-score-head"><div><small>Overall match</small><div className="ex-score-number">{score===null?"—":score}<span>{score!==null?"%":""}</span></div></div><span className="ex-score-badge"><span/>{scoreLabel(score)}</span></div>
            <div className="ex-meter" role="meter" aria-label="Overall match score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score??undefined}>{Array.from({length:20},(_,i)=><span key={i} style={{"--fill":Math.max(0,Math.min(100,((score??0)-i*5)*20))+"%"} as CSSProperties}/>)}</div>
            <div className="ex-meter-labels"><span>0%</span><span>50%</span><span>100%</span></div>
          </div>
          <div className="ex-metrics">{metrics.map(m=><div className="ex-metric" key={m.label}><m.icon size={15}/><span>{m.label}</span><strong className={m.tone}>{m.value}</strong></div>)}</div>
          <details className="ex-explain"><summary>How is this calculated?</summary><p>Skills 60%, recorded employment duration 25%, role title overlap 15%. Employment with incomplete dates is excluded. Unavailable metrics are excluded. This is an indicative comparison, not a hiring or ATS prediction.</p></details>
        </div>
      </section>
      <section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon blue"><Layers size={17}/></span>Skills comparison</h2>
        <div className="ex-card-body ex-skills">
          <div className="ex-skill-label"><Check size={15}/><strong>Matching skills</strong><span>{insights?.matched.length??0}</span></div>
          <div className="ex-chips">{insights?.matched.length?insights.matched.map(skill=><span className="ex-chip match" key={skill}><Check size={12}/>{skill}</span>):<small>No matching skills recorded.</small>}</div>
          <div className="ex-skill-label missing"><CircleMinus size={15}/><strong>Missing skills</strong><span>{insights?.missing.length??0}</span></div>
          <div className="ex-chips">{insights?.missing.length?insights.missing.map(skill=><span className="ex-chip missing" key={skill}>{skill}</span>):<small>{total?"All listed skills match.":"No required skills specified."}</small>}</div>
          <small className="ex-skills-note">Missing means not listed in your selected career profile.</small>
        </div>
      </section>
      <section className="ex-card">
        <button className="ex-category ex-expand" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span className="ex-category-icon slate"><FileText size={17}/></span>Job description{expanded?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button>
        <div className="ex-card-body"><p className="ex-description">{job.description?(expanded?job.description:job.description.split(/\n\s*\n/)[0]):"No job description provided."}</p>{job.url&&<a className="ex-job-link" href={job.url} target="_blank" rel="noreferrer">Open original job <ExternalLink size={13}/></a>}</div>
      </section>
      {embedded&&<section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon sage"><ArrowRight size={17}/></span>Continue in ResKit</h2>
        <div className="ex-card-body ex-links">
          <button className={"ex-remind"+(remind?" on":"")} aria-pressed={remind} onClick={()=>{setRemind(v=>!v);setNotice(remind?"Reminder removed.":"We will remind you in 1 week.");}}><BellRing size={15}/>{remind?"Reminder set for 1 week":"Remind me in 1 week"}{remind&&<Check size={14}/>}</button>
          <a href="#prep" onClick={e=>e.preventDefault()}><GraduationCap size={15}/>Prepare for this job<ExternalLink size={13}/></a>
          <a href="#timeline" onClick={e=>e.preventDefault()}><BriefcaseBusiness size={15}/>Timeline, follow-ups and messages<ExternalLink size={13}/></a>
        </div>
      </section>}
    </main>
    <footer className="ex-footer">
      {!embedded&&notice&&<div className="ex-notice" role="status">{notice}</div>}
      <div className="ex-footer-actions"><button className="ex-outline" disabled={!profile||!insights} onClick={()=>embedded?onOpenResume?.("cover"):profile&&insights&&open({kind:"cover",text:coverLetterDraft(job,profile,insights)})}><Mail size={17}/> Cover letter</button><button className="ex-primary" disabled={!profile||!insights} onClick={()=>embedded?onOpenResume?.("resume"):open({kind:"resume"})}><Sparkles size={17}/> Generate resume</button></div>
      {tracked?<Link className="ex-track" to={applicationPath+"?application="+encodeURIComponent(tracked.id)}><Check size={15}/> View application <ArrowRight size={15}/></Link>:<button className="ex-track" onClick={()=>open({kind:"track",date:localDate()})}><BriefcaseBusiness size={15}/> Track application <ArrowRight size={15}/></button>}
    </footer>
    {modal&&<FormDialog title={modal.kind==="review"?"Review job details":modal.kind==="cover"?"Cover letter draft":modal.kind==="resume"?"Generate resume":"Track application"} description={modal.kind==="review"?"Review and correct the job information used for the match.":modal.kind==="cover"?"Review and edit this locally generated draft before sending.":modal.kind==="resume"?"Create a separate resume draft based on your selected career profile. Matching skills are prioritized; no new qualifications are added.":"Confirm that you have already applied for this job."} headerTone="neutral" submitLabel={modal.kind==="review"?"Save details":modal.kind==="cover"?"Copy draft":modal.kind==="resume"?"Create draft":"Add application"} onSubmit={submit} onCancel={finish}>
      {modal.kind==="review"&&<div className="ex-dialog-fields">
        <TextField label="Job title" required value={modal.draft.title} onChange={e=>updateReview("title",e.target.value)}/>
        <TextField label="Company" required value={modal.draft.company} onChange={e=>updateReview("company",e.target.value)}/>
        {(["location","workMode","employment","salary","source","url"] as const).map(key=><TextField key={key} label={{location:"Location",workMode:"Work mode",employment:"Employment",salary:"Salary",source:"Source",url:"Job URL"}[key]} value={modal.draft[key]} onChange={e=>updateReview(key,e.target.value)}/>)}
        <TextField label="Minimum experience (years)" type="number" min="0" step="0.5" value={modal.draft.minExperience} onChange={e=>updateReview("minExperience",e.target.value)}/>
        <TextAreaField label="Required skills" rows={3} value={modal.skillsText} help="Separate skill names with commas." onChange={e=>setModal({...modal,skillsText:e.target.value})}/>
        <TextAreaField label="Job description" rows={6} value={modal.draft.description} onChange={e=>updateReview("description",e.target.value)}/>
      </div>}
      {modal.kind==="cover"&&<TextAreaField label="Cover letter" rows={12} value={modal.text} onChange={e=>setModal({...modal,text:e.target.value})}/>}
      {modal.kind==="resume"&&<div className="ex-dialog-summary"><FileText size={21}/><div><strong>{job.title}</strong><p>{profile?.name} · {insights?.matched.length??0} matching skills</p></div></div>}
      {modal.kind==="track"&&<><div className="ex-dialog-summary"><BriefcaseBusiness size={21}/><div><strong>{job.title}</strong><p>{job.company} · Applied</p></div></div><TextField label="Applied date" type="date" max={localDate()} required value={modal.date} onChange={e=>setModal({...modal,date:e.target.value})}/></>}
      {error&&<p className="ex-error" role="alert">{error}</p>}
    </FormDialog>}
  </div>;
}
