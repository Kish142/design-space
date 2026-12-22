import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BadgeCheck, BookOpen, BookmarkPlus, Check, FolderKanban, FolderPlus, Info, Layers, Plus, Target, Trash2 } from "lucide-react";
import { FormDialog } from "../../design-system/components/FormDialog";
import { proficiencyNames } from "../../design-system/components/ProficiencyChip";
import type { Proficiency } from "../../design-system/components/ProficiencyChip";
import { addConfirmedCareerSkill, getSavedSkillCategories } from "../onboarding/pages/professional-background/skills/SkillsSection";
import { addConfirmedProjectTechnology, getSavedAdditionalEntries } from "../onboarding/pages/professional-background/additional/AdditionalSection";
import { readStudioProfiles } from "../resume-studio/resume-store";
import { readAskState } from "../ask-ai/ask-data";
import { observeJob, readSkillState, removeSkillProject, saveSkill, setLearningStatus, skillInsights, skillKey, subscribeSkills } from "./skill-store";
import type { ProjectLink, SkillItem, SkillSource } from "./skill-store";
import "./skill-workflow.css";

export function useSkillWorkflow(){const [state,setState]=useState(readSkillState);useEffect(()=>subscribeSkills(()=>setState(readSkillState())),[]);return state;}
type Mode="known"|"learn"|"project";
type SaveProps={skill:string;options?:string[];source?:SkillSource;initialMode?:Mode;profileId?:string;project?:ProjectLink;onClose:()=>void;onSaved:(message:string)=>void};
const learningLabels={saved:"To learn",learning:"Learning",practicing:"Practicing"} as const;
const portfolioProjects=()=>getSavedAdditionalEntries().filter(e=>e.group==="projects");
const sourceLabel=(source:SkillSource)=>[source.title,source.company].filter(Boolean).join(" · ");
const projectLabel=(project:ProjectLink)=>project.kind==="portfolio"?"Portfolio project":"Ask AI workspace";
export function SaveSkillDialog({skill,options,source,initialMode="learn",profileId,project,onClose,onSaved}:SaveProps){
 const [name,setName]=useState(skill);
 const [mode,setMode]=useState<Mode>(initialMode);
 const [category,setCategory]=useState("Technical Skills");
 const [level,setLevel]=useState<Proficiency>(1);
 const [role,setRole]=useState(profileId??"library");
 const [destination,setDestination]=useState(project?project.kind+":"+project.id:"");
 const [used,setUsed]=useState(project?.intent==="used");
 const [confirmProjectSkill,setConfirmProjectSkill]=useState(false);
 const [error,setError]=useState("");
 const profiles=readStudioProfiles();
 const categories=[...new Set([...getSavedSkillCategories().map(c=>c.name),"Technical Skills","Tools & Platforms","Frontend Development","Testing","Backend Development","Soft Skills","Other"])];
 const projects:ProjectLink[]=[...portfolioProjects().map(p=>({id:p.id,name:p.name,kind:"portfolio" as const,intent:"practice" as const})),...readAskState().projects.filter(p=>!p.archived).map(p=>({id:p.id,name:p.name,kind:"workspace" as const,intent:"practice" as const}))];
 if(project&&!projects.some(p=>p.id===project.id&&p.kind===project.kind))projects.push(project);
 const picked=projects.find(p=>p.kind+":"+p.id===destination);
 const needsConfirmation=mode==="known"||(mode==="project"&&!!picked&&picked.kind==="portfolio"&&used&&confirmProjectSkill);
 const old=getSavedSkillCategories().flatMap(c=>c.skills).find(s=>skillKey(s.name)===skillKey(name));
 const choices=[{id:"known",label:"I already know this skill",description:"Add to professional skills and choose proficiency.",Icon:BadgeCheck},{id:"learn",label:"I want to learn this skill",description:"Save for learning without changing your resume.",Icon:BookOpen},{id:"project",label:"Add to a project",description:"Connect it to a portfolio or Ask AI project.",Icon:FolderPlus}] as const;
 function submit(){
  if(!name.trim()){setError("Enter a skill name.");return;}
  if(mode==="learn"&&old){setError("This skill is already in your Career Library. Select the professional skill or a project instead.");return;}
  if(mode==="project"&&!picked){setError("Select a project first.");return;}
  if(needsConfirmation&&!category.trim()){setError("Choose or enter a skill category.");return;}
  let persisted=true;
  if(mode==="project"&&picked){
   const intent=picked.kind==="portfolio"&&used?"used":"practice";
   if(intent==="used"&&!addConfirmedProjectTechnology(picked.id,name)){setError("This portfolio project is no longer available. Select another project.");return;}
   persisted=saveSkill({name,source,mode:"project",project:{...picked,intent}})&&persisted;
  }
  if(needsConfirmation){if(mode==="known"&&project?.kind==="portfolio"&&project.intent==="used")persisted=saveSkill({name,source,mode:"project",project})&&persisted;persisted=addConfirmedCareerSkill(name,category,level)&&persisted;persisted=saveSkill({name,source,mode:"known",category,level,profileId:role})&&persisted;}
  else if(mode==="learn")persisted=saveSkill({name,source,mode:"learn"})&&persisted;
  const message=needsConfirmation?name.trim()+" confirmed in your career skills.":mode==="project"?name.trim()+" linked to "+picked!.name+".":name.trim()+" saved to your learning list.";
  onSaved(message+(persisted?"":" (session only)"));
 }
 return <FormDialog title="Save a skill" description="Decide how this skill fits into your career." titleIcon={<BookmarkPlus size={22}/>} headerTone="neutral" submitLabel={mode==="known"?"Add to my skills":mode==="learn"?"Save to learning list":"Save to project"} onSubmit={submit} onCancel={onClose}>
  <div className="skw-dialog">
   <label className="skw-field">Skill name{options?.length?<select value={name} onChange={e=>setName(e.target.value)}>{[...new Set([skill,...options])].map(n=><option key={n}>{n}</option>)}</select>:<input readOnly={!!project} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Playwright"/>}</label>
   {source&&<div className="skw-source"><Target size={15}/><span>{source.kind==="job"?"Discovered in ":source.kind==="project"?"From ":""}{sourceLabel(source)}{source.demo?" · Demo job":""}</span></div>}
   <div className="skw-choices" role="radiogroup" aria-label="Save skill as">{choices.map(({id,label,description,Icon})=><label key={id} data-mode={id} data-selected={mode===id}><span className="skw-mode-icon"><Icon size={21}/></span><span className="skw-choice-copy"><strong>{label}</strong><small>{description}</small></span><input type="radio" name="skill-save-mode" checked={mode===id} onChange={()=>{setMode(id);setError("");}}/></label>)}</div>
   {mode==="project"&&<><label className="skw-field">Choose project<select value={destination} onChange={e=>{setDestination(e.target.value);setUsed(false);setConfirmProjectSkill(false);}}><option value="">Select an existing project</option>{projects.map(p=><option key={p.kind+":"+p.id} value={p.kind+":"+p.id}>{p.name} · {projectLabel(p)}</option>)}</select></label>
   {!projects.length&&<div className="skw-note"><Info size={16}/> Create a portfolio project in My Profile or a workspace in Ask AI first.</div>}
   {picked?.kind==="portfolio"&&<div className="skw-project-intent"><label><input type="radio" name="project-intent" checked={!used} onChange={()=>{setUsed(false);setConfirmProjectSkill(false);}}/> Plan to practice this skill</label><label><input type="radio" name="project-intent" checked={used} onChange={()=>setUsed(true)}/> I have used this skill in this project</label>{used&&<label><input type="checkbox" checked={confirmProjectSkill} onChange={e=>setConfirmProjectSkill(e.target.checked)}/> Also add to my professional skills</label>}</div>}
   <div className="skw-note"><Info size={16}/><span>{picked?.kind==="workspace"?"This is learning context, not a professional qualification.":used?"Only confirm technologies you actually used.":"Planned skills will not appear as project technologies or in your resume."}</span></div></>}
   {needsConfirmation&&<><label className="skw-field">Skill category<input list="skw-categories" value={category} onChange={e=>setCategory(e.target.value)}/><datalist id="skw-categories">{categories.map(c=><option key={c} value={c}/>)}</datalist></label><label className="skw-field">Proficiency<select value={level} onChange={e=>setLevel(Number(e.target.value) as Proficiency)}>{proficiencyNames.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label><label className="skw-field">Associate with role profile<select value={role} onChange={e=>setRole(e.target.value)}><option value="library">Career Library only</option>{profiles.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   {old&&<div className="skw-note"><Check size={16}/> This skill is already in your Career Library. Its existing proficiency will be preserved.</div>}
   </>}
   {mode==="learn"&&<div className="skw-note warm"><BookOpen size={16}/> Learning skills are saved separately and do not increase your job match or appear in a resume.</div>}
   {error&&<p className="skw-error" role="alert">{error}</p>}
  </div>
 </FormDialog>;
}

export function SkillHub({children,onEditingChange,onRecordsChange}:{children:ReactNode;onEditingChange:(editing:boolean)=>void;onRecordsChange:()=>void}){
 const state=useSkillWorkflow();
 const [tab,setTab]=useState<"known"|"learning"|"insights">("known");
 const [dialog,setDialog]=useState<{skill:string;source?:SkillSource;mode?:Mode}|null>(null);
 const [notice,setNotice]=useState("");
 const [query,setQuery]=useState("");
 const known=getSavedSkillCategories().flatMap(c=>c.skills);
 const knownKeys=new Set(known.map(s=>skillKey(s.name)));
 const learning=state.items.filter(s=>s.learning&&!knownKeys.has(s.key));
 const insights=skillInsights(state.jobs,known.map(s=>s.name));
 const visible=learning.filter(s=>s.key.includes(skillKey(query)));
 const selectTab=(next:typeof tab)=>{setTab(next);setQuery("");setNotice("");};
 const open=(name:string,source?:SkillSource,mode?:Mode)=>{setDialog({skill:name,source,mode});onEditingChange(true);};
 const close=()=>{setDialog(null);onEditingChange(false);};
 return <section className="skw-hub" data-design-id="career-skill-hub">
  <header className="skw-hero"><span className="skw-hero-icon"><Layers size={25}/></span><div><h2>Skills & learning</h2><p>Build your skill profile from real job requirements and project experience.</p></div><button type="button" className="skw-outline" onClick={()=>open("",undefined,tab==="known"?"known":"learn")}><Plus size={16}/> Save skill</button></header>
  <div className="skw-stats"><div data-tone="sage"><BadgeCheck size={23}/><strong>{known.length}</strong><span>Professional skills</span></div><div data-tone="lavender"><BookOpen size={23}/><strong>{learning.length}</strong><span>Learning list</span></div><div data-tone="gold"><Target size={23}/><strong>{insights.length}</strong><span>Skills discovered</span></div></div>
  <nav className="skw-tabs" aria-label="Skills sections">{([{id:"known",label:"My Skills"},{id:"learning",label:"Learning List"},{id:"insights",label:"Skill Insights"}] as const).map(t=><button key={t.id} type="button" aria-pressed={tab===t.id} onClick={()=>selectTab(t.id)}>{t.label}</button>)}</nav>
  {notice&&<div className="skw-status" role="status"><Check size={15}/>{notice}</div>}
  {tab==="known"&&children}
  {tab==="learning"&&<div className="skw-list"><div className="skw-section-top"><div><h3>Learning list</h3><p>Confirm a skill only when you have gained the proficiency.</p></div><input aria-label="Search learning skills" placeholder="Search skills" value={query} onChange={e=>setQuery(e.target.value)}/></div>
  {visible.length?visible.map(item=><div className="skw-item" key={item.key}><div className="skw-item-main"><span className="skw-item-icon"><BookOpen size={19}/></span><div><strong>{item.name}</strong><small>{item.category||"Learning goal"}{item.projects.length?" · "+item.projects.length+" project"+(item.projects.length===1?"":"s"):""}</small></div><label className="skw-status-select"><span className="skw-sr-only">Learning status for {item.name}</span><select value={item.learning??"saved"} onChange={e=>setLearningStatus(item.key,e.target.value as SkillItem["learning"])}>{Object.entries(learningLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
  {item.sources.length>0&&<div className="skw-origin">From {sourceLabel(item.sources[item.sources.length-1])}{item.sources[item.sources.length-1].demo?" · Demo job":""}</div>}
  {!!item.projects.length&&<div className="skw-origin">Projects: {item.projects.map(p=>p.name).join(", ")}</div>}
  <div className="skw-item-actions"><button type="button" className="skw-outline" onClick={()=>open(item.name,item.sources[item.sources.length-1],"project")}><FolderPlus size={15}/> Link project</button><button type="button" className="skw-primary" onClick={()=>open(item.name,item.sources[item.sources.length-1],"known")}><Check size={15}/> Confirm skill</button><button type="button" className="skw-icon-button" aria-label={"Remove "+item.name+" from learning list"} onClick={()=>{setLearningStatus(item.key,null);setNotice(item.name+" removed from learning list.");}}><Trash2 size={16}/></button></div></div>):<div className="skw-empty"><BookOpen size={28}/><strong>{query?"No matching learning skills":"Your learning list is empty"}</strong><p>{query?"Try another skill name.":"Save missing skills from the browser extension or add a learning goal here."}</p></div>}</div>}
  {tab==="insights"&&<div className="skw-list"><div className="skw-section-top"><div><h3>Skills worth exploring</h3><p>Missing from your Career Library across {state.jobs.length} reviewed job{state.jobs.length===1?"":"s"}.{state.jobs.some(j=>j.demo)?" Includes demo data.":""}</p></div></div>
    {insights.length?insights.map((item,i)=><div className="skw-insight" key={item.key}><div className="skw-insight-top"><strong>{item.name}</strong><span>{item.jobs.length} of {state.jobs.length} jobs</span></div><div className="skw-meter" role="meter" aria-label={item.name+" job frequency"} aria-valuemin={0} aria-valuemax={state.jobs.length} aria-valuenow={item.jobs.length}><i data-tone={i%3} style={{width:(100*item.jobs.length/state.jobs.length)+"%"}}/></div><div className="skw-insight-foot"><span>{item.jobs.map(j=>j.company).join(", ")}</span><button type="button" className="skw-outline" onClick={()=>open(item.name,{id:item.jobs[0].id,title:item.jobs[0].title,company:item.jobs[0].company,kind:"job",demo:item.jobs[0].demo},"learn")}><BookmarkPlus size={14}/> Save skill</button></div></div>):<div className="skw-empty"><Target size={27}/><strong>No skill gaps recorded yet</strong><p>Review job descriptions using the new extension variant to discover recurring requirements.</p></div>}
   <div className="skw-note"><Info size={16}/> Frequency reflects reviewed job descriptions, not market-wide demand.</div></div>}
  {dialog&&<SaveSkillDialog skill={dialog.skill} source={dialog.source} initialMode={dialog.mode} onClose={close} onSaved={message=>{close();onRecordsChange();setNotice(message);}}/>}
 </section>;
}

export function ProjectSkillPanel({onRecordsChange,onEditingChange}:{onRecordsChange:()=>void;onEditingChange:(editing:boolean)=>void}){
 const state=useSkillWorkflow();const projects=portfolioProjects();const known=new Set(getSavedSkillCategories().flatMap(c=>c.skills.map(s=>skillKey(s.name))));
 const [dialog,setDialog]=useState<{skill:string;source:SkillSource;project:ProjectLink;mode?:Mode}|null>(null);const [notice,setNotice]=useState("");
 return <section className="skw-project-panel"><header className="skw-panel-heading"><span className="skw-hero-icon"><FolderKanban size={22}/></span><div><h3>Project skill connections</h3><p>Confirm technologies used in a project to update your Career Library.</p></div></header>
  {notice&&<div className="skw-status" role="status">{notice}</div>}
  {projects.length?projects.map(project=>{const linked=state.items.filter(s=>s.projects.some(p=>p.id===project.id&&p.kind==="portfolio"&&p.intent==="practice"));const missing=project.skills.filter(s=>!known.has(skillKey(s)));return <div className="skw-project-card" key={project.id}><strong>{project.name}</strong><div className="skw-chip-row">{project.skills.map(s=><span className="skw-chip" data-tone={known.has(skillKey(s))?"sage":"gold"} key={s}>{known.has(skillKey(s))&&<Check size={12}/>} {s}</span>)}</div>{linked.length>0&&<div className="skw-project-learning"><small>Planned learning</small><div className="skw-chip-row">{linked.map(s=><button type="button" className="skw-outline" key={s.key} onClick={()=>{setDialog({skill:s.name,source:{id:project.id,title:project.name,kind:"project"},project:{id:project.id,name:project.name,kind:"portfolio",intent:"practice"},mode:"project"});onEditingChange(true);}}>{s.name} <Check size={13}/> Confirm use</button>)}</div></div>}{missing.length>0&&<div className="skw-project-sync"><Info size={16}/><div><strong>Skills not in Career Library</strong><p>Confirm a skill only if you have actually used it.</p><div className="skw-chip-row">{missing.map(s=><button type="button" className="skw-outline" key={s} onClick={()=>{setDialog({skill:s,source:{id:project.id,title:project.name,kind:"project"},project:{id:project.id,name:project.name,kind:"portfolio",intent:"used"}});onEditingChange(true);}}><Plus size={13}/> {s}</button>)}</div></div></div>}</div>}):<div className="skw-empty"><FolderPlus size={25}/><strong>No portfolio projects yet</strong><p>Add a project above to connect its technologies to your skill profile.</p></div>}
  {dialog&&<SaveSkillDialog skill={dialog.skill} source={dialog.source} initialMode={dialog.mode??"known"} project={dialog.project} onClose={()=>{setDialog(null);onEditingChange(false);}} onSaved={message=>{setNotice(message);setDialog(null);onEditingChange(false);onRecordsChange();}}/>}
 </section>;
}

export function WorkspaceSkillPanel({project}:{project:{id:string;name:string}}){
 const state=useSkillWorkflow();const [query,setQuery]=useState("");const [notice,setNotice]=useState("");
 const links=state.items.filter(s=>s.projects.some(p=>p.id===project.id&&p.kind==="workspace"));
 const link:ProjectLink={id:project.id,name:project.name,kind:"workspace",intent:"practice"};
 function add(){if(!query.trim())return;const ok=saveSkill({name:query,source:{id:project.id,title:project.name,kind:"project"},mode:"project",project:link});setNotice(query.trim()+" added as learning context"+(ok?".":" (session only)."));setQuery("");}
 return <section className="skw-workspace"><header className="skw-panel-heading"><span className="skw-hero-icon"><BookOpen size={23}/></span><div><h3>Project learning skills</h3><p>Save topics to explore in this workspace. They are not added to your resume automatically.</p></div></header><div className="skw-inline-input"><input aria-label="Skill to learn" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();add();}}} placeholder="e.g. Playwright"/><button type="button" className="skw-primary" disabled={!query.trim()} onClick={add}><Plus size={15}/> Add skill</button></div>
  {links.length?<div className="skw-chip-row">{links.map(s=><span className="skw-chip" key={s.key}>{s.name}<button type="button" aria-label={"Remove "+s.name+" from project"} onClick={()=>removeSkillProject(s.key,link)}><Trash2 size={13}/></button></span>)}</div>:<p className="skw-empty-inline">No learning skills connected to this workspace yet.</p>}
  {notice&&<p className="skw-status" role="status">{notice}</p>}</section>;
}

export function ResumeSkillNotice(){const state=useSkillWorkflow();const learning=state.items.filter(s=>s.learning).length;return <div className="skw-resume-note"><BadgeCheck size={19}/><div><strong>Confirmed career skills only</strong><p>{learning?learning+" learning skill"+(learning===1?" is":"s are")+" saved separately. ":"Learning goals stay separate. "}Import confirmed skills when you are ready; existing resume drafts are not changed automatically.</p></div></div>;}

export function applicationSkillRequirements(id:string){const key=id.startsWith("extension-")?id.slice("extension-".length):id;return readSkillState().jobs.find(j=>j.id===key);}
export function preparationSkillText(id:string){const requirements=applicationSkillRequirements(id);if(!requirements)return "";const known=new Set(getSavedSkillCategories().flatMap(c=>c.skills.map(s=>skillKey(s.name))));const missing=requirements.skills.filter(s=>!known.has(skillKey(s)));return missing.length?"\nSkills to review (not confirmed in Career Library): "+missing.join(", ")+".":"";
}
export function ApplicationSkillPanel({application}:{application:{id:string;title:string;company:string;resumeProfileId:string}}){
 const state=useSkillWorkflow();
 const [entry,setEntry]=useState("");const [dialog,setDialog]=useState<string|null>(null);const [notice,setNotice]=useState("");
 const id=application.id.startsWith("extension-")?application.id.slice("extension-".length):application.id;
 const job=state.jobs.find(j=>j.id===id);
 const requirements=job?.skills??[];
 const known=new Set(getSavedSkillCategories().flatMap(c=>c.skills.map(s=>skillKey(s.name))));
 const gaps=requirements.filter(s=>!known.has(skillKey(s)));
 const add=()=>{if(!entry.trim())return;const ok=observeJob({id,title:application.title,company:application.company,skills:[...requirements,entry.trim()],demo:job?.demo});setEntry("");setNotice(ok?"Job requirement recorded.":"Job requirement recorded for this session.");};
 return <section className="skw-project-panel" data-design-id="application-skills-panel"><header className="skw-panel-heading"><span className="skw-hero-icon"><Target size={22}/></span><div><h3>Skills for this job</h3><p>Review captured requirements and save gaps for interview preparation.</p></div></header>
  {requirements.length?<><div className="skw-chip-row">{requirements.map(s=><span className="skw-chip" data-tone={known.has(skillKey(s))?"sage":"gold"} key={s}>{known.has(skillKey(s))&&<Check size={12}/>} {s}</span>)}</div><small>{gaps.length} of {requirements.length} requirements not confirmed in Career Library.{job?.demo?" Includes demo job data.":""}</small>{gaps.length>0&&<div className="skw-chip-row">{gaps.map(s=><button type="button" className="skw-outline" key={s} onClick={()=>setDialog(s)}><BookmarkPlus size={14}/> {s}</button>)}</div>}</>:<div className="skw-note"><Info size={16}/> No structured skills captured yet. Add a requirement from the job description below.</div>}
  <div className="skw-inline-input"><input aria-label="Job skill requirement" value={entry} onChange={e=>setEntry(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();add();}}} placeholder="Add a required skill"/><button type="button" className="skw-outline" disabled={!entry.trim()} onClick={add}><Plus size={15}/> Add</button></div>
  {notice&&<p className="skw-status" role="status">{notice}</p>}
  {dialog&&<SaveSkillDialog skill={dialog} options={gaps} source={{id,title:application.title,company:application.company,kind:"job",demo:job?.demo}} profileId={application.resumeProfileId||undefined} onClose={()=>setDialog(null)} onSaved={message=>{setDialog(null);setNotice(message);}}/>}
 </section>;
}
