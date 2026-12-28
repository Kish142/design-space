import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowRight, Bookmark, BookmarkPlus, BriefcaseBusiness, CalendarClock, Check, ClipboardCheck, ChevronDown, ChevronUp, FileText, Layers, Mail, MapPin, RefreshCw, Sparkles, Target, UserRound, X, Monitor, CircleMinus, Pencil, Banknote, ExternalLink, GraduationCap, TextSelect, Info } from "lucide-react";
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
import "../extension-intelligence.css";
import "../extension-illustrated.css";
import { ApplicationAssistant, TrackingForm } from "../components/ApplicationAssistant";
import "../extension-application.css";
import { SaveSkillDialog, useSkillWorkflow } from "../../skill-workflow/SkillWorkflow";
import { observeJob, skillKey } from "../../skill-workflow/skill-store";

type Modal = {kind:"review"; draft:ExtensionJob; skillsText:string} | {kind:"cover"; text:string} | {kind:"resume"} | {kind:"track";date:string;method?:"auto"|"manual"};
const scoreTone=(score:number|null)=>score===null?"neutral":score>=75?"strong":score>=50?"moderate":"low";
const scoreLabel=(score:number|null)=>score===null?"Insufficient details":score>=75?"Strong match":score>=50?"Partial match":"Limited match";
const findApplication=(job:ExtensionJob)=>readApplications().find(a=>a.id==="extension-"+job.id||(!!job.url&&a.jobUrl===job.url));

export function ExtensionPanelPage({variant="classic",compactActions=false,skillWorkflow=false,embedded=false,onOpenResume,trackScene="none"}:{variant?:"classic"|"intelligence"|"compact"|"illustrated"|"application";compactActions?:boolean;skillWorkflow?:boolean;embedded?:boolean;onOpenResume?:(intent:"resume"|"cover")=>void;trackScene?:"none"|"auto"|"confirm"}={}){
  const navigate=useNavigate();
  const [state,setState]=useState(readExtension);
  const [profiles,setProfiles]=useState(readStudioProfiles);
  const [modal,setModal]=useState<Modal|null>(null);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [expanded,setExpanded]=useState(false);
  const [tab,setTab]=useState<"insights"|"details"|"documents">("insights");
  const application=variant==="application";
  const illustrated=variant==="illustrated"||application;
  const [assistantOpen,setAssistantOpen]=useState(false);
  const [skillDialog,setSkillDialog]=useState<string|null>(null);
  const workflowState=useSkillWorkflow();
  const modern=variant==="intelligence"||variant==="compact";
  const [closed,setClosed]=useState(false);
  const [track,setTrack]=useState<"none"|"auto"|"confirm"|"applied"|"notyet"|"undone">(trackScene);
  const job=state.job;
  const profile=profiles.find(p=>p.id===state.profileId)??profiles[0];
  useEffect(()=>{if(skillWorkflow)for(const item of [job,...state.savedJobs.filter(j=>j.id!==job.id)])observeJob({id:item.id,title:item.title,company:item.company,skills:item.requiredSkills,demo:item.id==="demo-frontend-job"});},[skillWorkflow,job,state.savedJobs]);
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
      persist({...state,generatedResumes:{...state.generatedResumes,[job.id]:[...(state.generatedResumes?.[job.id]??[]),result.id]}});
      finish();navigate(studioBuilderPath(result.id));
    }else if(modal.kind==="track"){
      if(!modal.date||modal.date>localDate()){setError("Enter an application date that is not in the future.");return;}
      if(findApplication(job)){setNotice("This job is already tracked.");finish();return;}
      const entry={...blankApplication(),id:"extension-"+job.id,company:job.company,title:job.title,description:job.description,location:job.location,workMode:job.workMode,employment:job.employment,source:job.source,jobUrl:job.url,appliedDate:modal.date,...(application?{applicationMethod:modal.method??"manual"}:{}),history:[{status:"applied" as const,at:modal.date+"T12:00:00"}]};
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
  return <div className={"ex-shell"+(embedded?" ex-embedded":"")} data-design-id="extension-panel" data-extension-variant={variant} data-action-layout={application&&compactActions?"compact":undefined}>
    {!embedded&&<header className="ex-header">
      <div className="ex-brand"><span className="ex-brand-mark">R</span><div><strong>ResKit</strong><small>{modern?"Job assistant":"Job insights"}</small></div></div>
      <div className="ex-header-actions"><button title="Refresh career profile" aria-label="Refresh career profile" onClick={refresh}><RefreshCw size={17}/></button><button title="Close panel" aria-label="Close panel" onClick={()=>setClosed(true)}><X size={19}/></button></div>
    </header>}
    {modern?<main className="ex-content ei-content">
      <div className="ei-detection"><span><i/>{job.source||"Manual entry"} · Demo job</span><button type="button" onClick={refresh}><RefreshCw size={13}/> Refresh profile</button></div>
      <section className="ei-job"><div className="ei-job-title"><div className="ex-company-avatar">{initials}</div><div><span>{job.company}</span><h1>{job.title}</h1></div><button type="button" className="ei-bookmark" aria-label={saved?"Remove saved job":"Save job"} title={saved?"Saved":"Save job"} aria-pressed={saved} onClick={toggleSave}><Bookmark size={18} fill={saved?"currentColor":"none"}/></button></div><div className="ex-facts">{jobFacts.map(f=><div key={f.label} className="ex-fact"><span className={"ex-fact-icon "+f.tone}><f.icon size={15}/></span><div><small>{f.label}</small><strong>{f.value||"Not provided"}</strong></div></div>)}</div><div className="ei-job-foot"><span>{tracked?<><Check size={13}/> Already tracked</>:saved?<><Bookmark size={13}/> Saved job</>:<><Info size={13}/> Extracted job information</>}</span><button type="button" className="ei-link" onClick={()=>open({kind:"review",draft:{...job},skillsText:job.requiredSkills.join(", ")})}><Pencil size={13}/> Review details</button></div></section>
      <nav className="ei-tabs" aria-label="Job assistant sections">{(["insights","details","documents"] as const).map(item=><button key={item} type="button" aria-pressed={tab===item} onClick={()=>setTab(item)}>{item==="insights"?"Match insights":item==="details"?"Job details":"Documents"}</button>)}</nav>
      {tab==="insights"&&<><section className={"ei-match "+tone} data-design-id="extension-match-insights"><svg className="ei-orbit" viewBox="0 0 150 100" aria-hidden="true" fill="none" stroke="#9BABBc"><ellipse cx="90" cy="20" rx="70" ry="52" transform="rotate(-30 90 20)"/><ellipse cx="90" cy="20" rx="62" ry="44" transform="rotate(-30 90 20)"/><ellipse cx="90" cy="20" rx="54" ry="36" transform="rotate(-30 90 20)"/><circle cx="42" cy="56" r="4" fill="#A196B5"/></svg><div className="ei-match-top"><span><Sparkles size={15}/> ResKit analysis</span><small>Indicative match</small></div><div className="ei-match-summary"><div className="ei-ring" role={score===null?"img":"meter"} aria-label={score===null?"Match unavailable":"Overall match score"} aria-valuemin={score===null?undefined:0} aria-valuemax={score===null?undefined:100} aria-valuenow={score??undefined}><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="45" className="ei-ring-track"/><circle cx="55" cy="55" r="45" className="ei-ring-fill" strokeDasharray={((score??0)/100*2*Math.PI*45)+" "+(2*Math.PI*45)} transform="rotate(-90 55 55)"/></svg><div><strong>{score===null?"—":score}<small>{score!==null?"%":""}</small></strong><span>Overall fit</span></div></div><div className="ei-match-copy"><span className="ei-score-badge">{scoreLabel(score)}</span><h2>{!profile?"Choose a career profile":score===null?"Not enough details":score>=75?"Strong potential fit":score>=50?"Review the gaps":"Explore role requirements"}</h2><p>{!profile?"Select a profile to compare your background with this job.":score===null?"Review the job details and update your profile to calculate a match.":score>=75?"Your profile aligns with several requirements. Review any missing skills before applying.":score>=50?"Some requirements align with your profile. Review the remaining gaps.":"Check the listed requirements and consider whether this role fits your goals."}</p></div></div><label className="ei-profile"><span><UserRound size={14}/> Career profile</span><select aria-label="Career profile" value={profile?.id??""} onChange={e=>persist({...state,profileId:e.target.value})}>{profiles.length?profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>):<option value="">No career profile</option>}</select></label></section>
      {variant==="intelligence"?<section className="ei-card"><div className="ei-section"><h2>Match breakdown</h2><span>3 factors</span></div>{[{label:"Skill alignment",value:profile&&total?Math.round(insights!.matched.length/total*100):null,color:"skills",detail:profile&&total?insights!.matched.length+" of "+total+" skills":""},{label:"Experience alignment",value:insights?.experienceScore==null?null:Math.round(insights.experienceScore*100),color:"experience",detail:insights?.experienceYears==null?"":insights.experienceYears+" yrs recorded"},{label:"Role relevance",value:insights?.roleScore==null?null:Math.round(insights.roleScore*100),color:"role",detail:"Title overlap"}].map(m=><div className="ei-factor" key={m.label} data-tone={m.color}><div><span>{m.label}</span><strong>{m.value===null?"Not available":m.value+"%"}</strong></div><div className="ei-factor-track" role={m.value===null?undefined:"meter"} aria-label={m.label} aria-valuemin={m.value===null?undefined:0} aria-valuemax={m.value===null?undefined:100} aria-valuenow={m.value??undefined}><i style={{width:(m.value??0)+"%"}}/></div>{m.detail&&m.value!==null&&<small>{m.detail}</small>}</div>)}<details className="ex-explain"><summary>How is this calculated?</summary><p>Skills 60%, recorded employment duration 25%, role title overlap 15%. Employment with incomplete dates is excluded. Unavailable metrics are excluded. This is an indicative comparison, not a hiring or ATS prediction.</p></details></section>:<section className="ei-card ei-brief"><h2>Why this job fits</h2>{insights&&insights.matched.length>0&&<p><Check size={15}/> {insights.matched.length} of {total} required skills are recorded in your profile.</p>}{insights?.experienceResult==="meets"&&<p><Check size={15}/> Recorded experience meets the stated minimum.</p>}{insights?.roleResult==="strong"&&<p><Check size={15}/> Your recorded role titles align with this job.</p>}{(!insights||(!insights.matched.length&&insights.experienceResult!=="meets"&&insights.roleResult!=="strong"))&&<p><Info size={15}/> Review the required skills and career profile before applying.</p>}<details className="ex-explain"><summary>How is this calculated?</summary><p>Skills 60%, employment duration 25%, role title overlap 15%. Unavailable metrics are excluded; this is not a hiring prediction.</p></details></section>}
      <section className="ei-card"><div className="ei-section"><h2>Skills comparison</h2><span>{profile&&total?insights!.matched.length+" of "+total+" matched":"Not available"}</span></div><div className="ex-skill-label"><Check size={15}/><strong>Matching skills</strong></div><div className="ex-chips">{insights?.matched.length?insights.matched.map(skill=><span className="ex-chip match" key={skill}>{skill}</span>):<small>{profile?"No matching skills recorded.":"Choose a career profile."}</small>}</div><div className="ex-skill-label missing"><CircleMinus size={15}/><strong>Skills to improve</strong></div><div className="ex-chips">{insights?.missing.length?insights.missing.map(skill=><span className="ex-chip missing" key={skill}>{skill}</span>):<small>{!profile?"Choose a career profile.":total?"All listed skills match.":"No required skills specified."}</small>}</div><small className="ex-skills-note">Missing skills are not recorded in your selected profile.</small></section>
      <section className="ei-recommendation"><Sparkles size={19}/><div><h2>Improve your application</h2><p>{insights?.matched.length?"Highlight your recorded "+insights.matched.slice(0,3).join(", ")+" skills in a tailored resume.": "Review and update your career profile before tailoring your resume."}{insights?.missing.length?" Address the missing requirements without adding unearned qualifications.":""}</p>{variant==="compact"&&<button type="button" className="ex-primary" disabled={!profile||!insights} onClick={()=>open({kind:"resume"})}>Tailor resume <ArrowRight size={15}/></button>}</div></section></>}
      {tab==="details"&&<section className="ei-card"><div className="ei-section"><h2>Job description</h2><button type="button" className="ei-link" onClick={()=>open({kind:"review",draft:{...job},skillsText:job.requiredSkills.join(", ")})}><Pencil size={13}/> Edit</button></div><p className="ex-description">{job.description||"No description provided."}</p>{job.url&&<a className="ex-job-link" href={job.url} target="_blank" rel="noreferrer">Open original job <ExternalLink size={13}/></a>}<div className="ei-divider"/><h2>Required skills</h2><div className="ex-chips">{job.requiredSkills.length?job.requiredSkills.map(skill=><span className="ei-required" key={skill}>{skill}</span>):<small>No required skills specified.</small>}</div><div className="ei-divider"/><h2>Application tracking</h2>{tracked?<Link className="ex-track" to={applicationPath+"?application="+encodeURIComponent(tracked.id)}><Check size={15}/> View tracked application <ArrowRight size={15}/></Link>:<button type="button" className="ex-track" onClick={()=>open({kind:"track",date:localDate()})}><BriefcaseBusiness size={15}/> Mark as applied <ArrowRight size={15}/></button>}</section>}
      {tab==="documents"&&<section className="ei-card"><h2>Application documents</h2><p className="ei-doc-note">Create a separate resume draft or editable cover letter based on your selected profile.</p><label className="ei-profile"><span><UserRound size={14}/> Career profile</span><select aria-label="Document career profile" value={profile?.id??""} onChange={e=>persist({...state,profileId:e.target.value})}>{profiles.length?profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>):<option value="">No career profile</option>}</select></label><button type="button" className="ex-primary ei-doc-action" disabled={!profile||!insights} onClick={()=>open({kind:"resume"})}><FileText size={17}/> Tailor resume</button><button type="button" className="ex-outline ei-doc-action" disabled={!profile||!insights} onClick={()=>profile&&insights&&open({kind:"cover",text:coverLetterDraft(job,profile,insights)})}><Mail size={17}/> Create cover letter</button><div className="ei-divider"/><h2>Resume drafts for this job</h2>{profiles.filter(p=>(state.generatedResumes?.[job.id]??[]).includes(p.id)).length?profiles.filter(p=>(state.generatedResumes?.[job.id]??[]).includes(p.id)).map(p=><Link key={p.id} className="ei-draft" to={studioBuilderPath(p.id)}><FileText size={15}/><span>{p.name}</span><ArrowRight size={14}/></Link>):<p className="ei-doc-note">No drafts created for this job yet.</p>}</section>}
    </main>:<main className="ex-content">
      {embedded&&(track==="auto"||track==="applied")&&<div className="ex-track-banner ok" role="status"><span className="ex-tb-icon"><Check size={18} strokeWidth={2.5}/></span><div><strong>Tracked as Applied</strong><small>{track==="auto"?"We detected your submission on "+(job.source||"this site")+". Added to your Applications.":"Added to your Applications as Applied."}</small><div className="ex-tb-actions"><a href="#application" onClick={e=>e.preventDefault()}>View application</a><button onClick={()=>{setTrack("undone");setNotice("Removed from Applications.");}}>Undo</button></div></div></div>}
      {embedded&&track==="confirm"&&<div className="ex-track-banner ask" role="group" aria-label="Confirm application"><span className="ex-tb-icon"><ClipboardCheck size={18}/></span><div><strong>Did you apply to this job?</strong><small>We saw the application form but could not confirm it was sent. Status: Needs confirmation.</small><div className="ex-tb-actions"><button className="ex-tb-yes" onClick={()=>setTrack("applied")}>Yes, I applied</button><button onClick={()=>setTrack("notyet")}>Not yet</button></div></div></div>}
      {embedded&&track==="notyet"&&<div className="ex-track-banner soft"><span className="ex-tb-icon"><Bookmark size={17}/></span><div><strong>Kept as Saved</strong><small>We will ask again if you return to the application.</small></div></div>}
      <section className="ex-job">
        <div className="ex-job-top"><div className="ex-company-avatar">{initials}</div><div className="ex-company-name">{job.company}</div><button className={"ex-save "+(saved?"ex-saved":"")} aria-pressed={saved} onClick={toggleSave}><Bookmark size={15} fill={saved?"currentColor":"none"}/>{saved?"Saved":"Save job"}</button></div>
        {illustrated?<div className="exi-job-heading"><h1>{job.title}</h1><ExtensionIllustration kind="job"/></div>:<h1>{job.title}</h1>}
        <div className="ex-facts">{jobFacts.map(f=><div key={f.label} className="ex-fact"><span className={"ex-fact-icon "+f.tone}><f.icon size={15}/></span><div><small>{f.label}</small><strong>{f.value||"Not provided"}</strong></div></div>)}</div>
        <div className="ex-source"><span><span className="ex-source-dot"/>{job.source||"Manual entry"} · Demo data</span><button onClick={()=>open({kind:"review",draft:{...job},skillsText:job.requiredSkills.join(", ")})}><Pencil size={13}/> Review details</button></div>
        {embedded&&<div className="ex-source ex-source-alt"><span>Details look wrong?</span><button onClick={()=>setNotice("Select the job text on the page, then press Use selection.")}><TextSelect size={13}/> Select job text</button></div>}
      </section>
      <section className="ex-card">
        <h2 className="ex-category"><span className="ex-category-icon sage"><Sparkles size={17}/></span>Job match insights{illustrated&&<ExtensionIllustration kind="match"/>}</h2>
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
        <h2 className="ex-category"><span className="ex-category-icon blue"><Layers size={17}/></span>Skills comparison{illustrated&&<ExtensionIllustration kind="skills"/>}</h2>
        <div className="ex-card-body ex-skills">
          <div className="ex-skill-label"><Check size={15}/><strong>Matching skills</strong><span>{insights?.matched.length??0}</span></div>
          <div className="ex-chips">{insights?.matched.length?insights.matched.map(skill=><span className="ex-chip match" key={skill}><Check size={12}/>{skill}</span>):<small>No matching skills recorded.</small>}</div>
          <div className="ex-skill-label missing"><CircleMinus size={15}/><strong>Missing skills</strong><span>{insights?.missing.length??0}</span></div>
          <div className="ex-chips">{insights?.missing.length?insights.missing.map(skill=>skillWorkflow?<button type="button" className="ex-chip missing skw-missing-action" key={skill} onClick={()=>setSkillDialog(skill)} aria-label={"Save "+skill} title="Save skill or connect to project">{skill} {workflowState.items.some(s=>s.key===skillKey(skill)&&(s.learning||s.projects.length))?<Bookmark size={12}/>:<BookmarkPlus size={12}/>}</button>:<span className="ex-chip missing" key={skill}>{skill}</span>):<small>{total?"All listed skills match.":"No required skills specified."}</small>}</div>
          {skillWorkflow&&!!insights?.missing.length&&<button type="button" className="skw-save-entry" onClick={()=>setSkillDialog(insights.missing[0])}><BookmarkPlus size={21}/><span><strong>Save missing skills</strong><small>Learn, confirm or link to a project.</small></span><ChevronDown size={15}/></button>}
          <small className="ex-skills-note">Missing means not listed in your selected career profile.</small>
        </div>
      </section>
      <section className="ex-card">
        <button className="ex-category ex-expand" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span className="ex-category-icon slate"><FileText size={17}/></span>Job description{illustrated&&<ExtensionIllustration kind="description"/>}{expanded?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button>
        <div className="ex-card-body"><p className="ex-description">{job.description?(expanded?job.description:job.description.split(/\n\s*\n/)[0]):"No job description provided."}</p>{job.url&&<a className="ex-job-link" href={job.url} target="_blank" rel="noreferrer">Open original job <ExternalLink size={13}/></a>}</div>
      </section>
      {embedded&&!(track==="auto"||track==="applied")&&<a className="ex-prep-link" href="#prep" onClick={e=>e.preventDefault()}><GraduationCap size={16}/><span>Prepare for this job</span><ExternalLink size={13}/></a>}
    </main>}
    <footer className="ex-footer">
      {notice&&<div className="ex-notice" role="status">{notice}</div>}
      {application?<div className="exa-action-panel" data-design-id="extension-action-panel">
        {tracked?<div className="exa-tracked-banner"><span className="exa-tracked-icon"><Check size={20} strokeWidth={2.5}/></span><div><strong>Application tracked</strong><small>{tracked.appliedDate?"Applied on "+new Date(tracked.appliedDate+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"Saved to your application tracker"}</small></div></div>:compactActions?<button type="button" className="ex-primary exa-compact-apply" onClick={()=>setAssistantOpen(true)}><span className="exa-compact-apply-icon"><ClipboardCheck size={22} strokeWidth={1.7}/></span><span className="exa-compact-apply-copy"><strong>Apply for this job</strong><small>Auto-fill or apply manually</small></span><ArrowRight size={17}/></button>:<div className="exa-action-heading"><h2>Ready to apply?</h2><span className="exa-action-art" aria-hidden="true"><ClipboardCheck size={21} strokeWidth={1.7}/></span></div>}
        {tracked&&<Link className="ex-primary exa-action-main" to={applicationPath+"?application="+encodeURIComponent(tracked.id)}>View application <ArrowRight size={16}/></Link>}
        <div className="exa-document-actions">
          <button type="button" className="exa-document-card resume" disabled={!profile||!insights} onClick={()=>open({kind:"resume"})}><span className="exa-document-icon"><FileText size={19}/></span><span className="exa-document-copy"><strong>Tailor resume</strong>{!compactActions&&<small>Match this role</small>}</span></button>
          <button type="button" className="exa-document-card cover" disabled={!profile||!insights} onClick={()=>profile&&insights&&open({kind:"cover",text:coverLetterDraft(job,profile,insights)})}><span className="exa-document-icon"><Mail size={19}/></span><span className="exa-document-copy"><strong>Cover letter</strong>{!compactActions&&<small>Personalize your letter</small>}</span></button>
        </div>
        {!tracked&&<>{!compactActions&&<button type="button" className="ex-primary exa-action-main" onClick={()=>setAssistantOpen(true)}><Sparkles size={16}/> Apply for this job <ArrowRight size={16}/></button>}
        <div className="exa-track-prompt">{!compactActions&&<span>Already applied?</span>}<button type="button" onClick={()=>open({kind:"track",date:localDate(),method:"manual"})}>{compactActions&&<ClipboardCheck size={15}/>} Track application <ArrowRight size={14}/></button></div></>}
      </div>:<>{embedded&&(track==="auto"||track==="applied")?<div className="ex-footer-actions ex-footer-one"><button className="ex-primary" onClick={()=>setNotice("Opening interview prep in ResKit.")}><GraduationCap size={17}/> Prepare for this interview <ExternalLink size={14}/></button></div>:<div className="ex-footer-actions"><button className="ex-outline" disabled={!profile||!insights} onClick={()=>embedded?onOpenResume?.("cover"):profile&&insights&&open({kind:"cover",text:coverLetterDraft(job,profile,insights)})}><Mail size={17}/> Cover letter</button><button className="ex-primary" disabled={!profile||!insights} onClick={()=>embedded?onOpenResume?.("resume"):open({kind:"resume"})}><Sparkles size={17}/> {modern?"Tailor resume":"Generate resume"}</button></div>}
      {modern&&<button type="button" className="ex-outline ei-save-footer" aria-pressed={saved} onClick={toggleSave}><Bookmark size={16} fill={saved?"currentColor":"none"}/>{saved?"Saved job":"Save job"}</button>}
      {embedded&&(track==="auto"||track==="applied")?null:<>{tracked?<Link className="ex-track" to={applicationPath+"?application="+encodeURIComponent(tracked.id)}><Check size={15}/> View application <ArrowRight size={15}/></Link>:<button className="ex-track" onClick={()=>open({kind:"track",date:localDate()})}><BriefcaseBusiness size={15}/> {embedded?"Already applied? Track manually":"Track application"} <ArrowRight size={15}/></button>}</>}
      </>}
    </footer>
    {skillDialog!==null&&<SaveSkillDialog skill={skillDialog} options={insights?.missing??[]} profileId={profile?.id} source={{id:job.id,title:job.title,company:job.company,kind:"job",demo:job.id==="demo-frontend-job"}} onClose={()=>setSkillDialog(null)} onSaved={message=>{setSkillDialog(null);setProfiles(readStudioProfiles());setNotice(message);}}/>}
    {assistantOpen&&<ApplicationAssistant job={job} profile={profile} onClose={()=>setAssistantOpen(false)} onReview={()=>{setAssistantOpen(false);open({kind:"review",draft:{...job},skillsText:job.requiredSkills.join(", ")});}} onResume={()=>{setAssistantOpen(false);open({kind:"resume"});}} onCover={()=>{if(profile&&insights){setAssistantOpen(false);open({kind:"cover",text:coverLetterDraft(job,profile,insights)});}}} onTrack={()=>{setAssistantOpen(false);open({kind:"track",date:localDate(),method:"manual"});}} tracked={!!tracked}/>}
    {modal&&<FormDialog title={modal.kind==="review"?"Review job details":modal.kind==="cover"?"Cover letter draft":modal.kind==="resume"?"Generate resume":"Track application"} description={modal.kind==="review"?"Review and correct the job information used for the match.":modal.kind==="cover"?"Review and edit this locally generated draft before sending.":modal.kind==="resume"?"Create a separate resume draft based on your selected career profile. Matching skills are prioritized; no new qualifications are added.":application?"Save this job after you have submitted your application.":"Confirm that you have already applied for this job."} headerTone="neutral" titleIcon={application&&modal.kind==="track"?<CalendarClock size={21}/>:undefined} submitLabel={modal.kind==="review"?"Save details":modal.kind==="cover"?"Copy draft":modal.kind==="resume"?"Create draft":application?"Track application":"Add application"} onSubmit={submit} onCancel={finish}>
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
      {modal.kind==="track"&&(application?<TrackingForm job={job} date={modal.date} method={modal.method??"manual"} onDate={date=>setModal({...modal,date})} onMethod={method=>setModal({...modal,method})}/>:<><div className="ex-dialog-summary"><BriefcaseBusiness size={21}/><div><strong>{job.title}</strong><p>{job.company} · Applied</p></div></div><TextField label="Applied date" type="date" max={localDate()} required value={modal.date} onChange={e=>setModal({...modal,date:e.target.value})}/></>)}
      {error&&<p className="ex-error" role="alert">{error}</p>}
    </FormDialog>}
  </div>;
}

export function ExtensionIntelligencePage(){return <ExtensionPanelPage variant="intelligence"/>;}
export function ExtensionCompactPage(){return <ExtensionPanelPage variant="compact"/>;}

function ExtensionIllustration({kind}:{kind:"job"|"match"|"skills"|"description"}){
  const Icon=kind==="job"?BriefcaseBusiness:kind==="match"?Target:kind==="skills"?Layers:FileText;
  const Accent=kind==="job"?Bookmark:kind==="match"?Sparkles:kind==="skills"?Check:kind==="description"?Pencil:Check;
  return <span className={"exi-art exi-art-"+kind} aria-hidden="true">
    <span className="exi-art-orbit"/><span className="exi-art-back"/>
    <span className="exi-art-front"><Icon size={kind==="job"?23:19} strokeWidth={1.6}/></span>
    <span className="exi-art-accent"><Accent size={12} strokeWidth={2}/></span>
    <span className="exi-art-dot"/>
  </span>;
}
export function ExtensionIllustratedPage(){return <ExtensionPanelPage variant="illustrated"/>;}

export function ExtensionApplicationPage(){return <ExtensionPanelPage variant="application"/>;}

export function ExtensionCompactApplicationPage(){return <ExtensionPanelPage variant="application" compactActions/>;}

export function ExtensionSkillWorkflowPage(){return <ExtensionPanelPage variant="application" compactActions skillWorkflow/>;}
