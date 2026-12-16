import { ActionGroup } from "../../../../../design-system/components/ActionGroup";
import { SurfaceCard } from "../../../../../design-system/components/SurfaceCard";
import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, BookOpen, CalendarDays, ChevronDown, FileText, GraduationCap, MapPin, Plus, Users } from "lucide-react";
import { AcademicScore } from "../../../../../design-system/components/AcademicScore";
import { EmptyState } from "../../../../../design-system/components/EmptyState";
import { FormDialog } from "../../../../../design-system/components/FormDialog";
import { ConfirmDialog } from "../../../../../design-system/components/ConfirmDialog";
import { Checkbox, SelectField, TextAreaField, TextField } from "../../../../../design-system/forms/FormControls";
import { MonthYearField, TagInput } from "../../../../../design-system/forms/AdvancedFields";
import { useTestData } from "../../../../../test-data/store";
import { blankEducation, cleanEducation, formatDate, gradeError, gradingSystems, hasDate, monthIndex, parseEducationData, sampleEducation, sortEducation } from "./fixtures";
import type { Education, GradingSystem } from "./fixtures";
import "./education.css";

let savedEducation: Education[] = [];
export function getSavedEducation() { return structuredClone(savedEducation); }
export function getSavedEducationCount() { return savedEducation.length; }
let educationDraft: Education | null = null;

function EducationCard({item,onEdit,onDelete,refined=false}:{refined?:boolean;item:Education;onEdit:()=>void;onDelete:()=>void}) {
  const [open,setOpen]=useState(false);
  const detailsId=useId();
  const coursework=item.coursework.filter(s=>s.trim());
  const hasDetails=!!(coursework.length||item.activities.trim()||item.description.trim());
  const hasGrade=item.grading!=="Not specified"&&!!item.score.trim();
  const score=item.grading==="Percentage"?item.score+"%":(item.grading==="CGPA"||item.grading==="GPA")?item.score+" / "+item.scale:item.score;
  const tone=item.degree.toLowerCase().includes("school")||item.degree.toLowerCase().includes("secondary")?"info":"violet";
  return <SurfaceCard className={"rk-entry-card pb-edu-card pb-edu-"+tone} data-design-id="education-card" data-design-tokens="--secondary-300 --secondary-400 --secondary-gradient-start --secondary">
    <div className="pb-edu-header">
      <span className="pb-edu-avatar"><GraduationCap size={28}/></span>
      <div className="pb-edu-identity">
        <h3>{item.degree}</h3>
        {item.field.trim()&&<p className="pb-edu-field">{item.field}</p>}
        <p className="pb-edu-institution">{item.institution}</p>

      </div>
      <div className="pb-edu-side">
        <ActionGroup label={item.degree} onEdit={onEdit} actions={[{label:"Delete",onSelect:onDelete,destructive:true}]} />
        {hasGrade&&<AcademicScore label={item.grading==="Letter grade"?"Grade":item.grading} score={score}/>}

      </div>
        <div className="rk-entry-meta pb-edu-meta">
          {item.location.trim()&&<><span><MapPin size={14}/>{item.location}</span><span aria-hidden="true">·</span></>}
          <span><CalendarDays size={14}/>{formatDate(item.start)} – {item.current?"Present":formatDate(item.end)}</span>
        </div>
        {hasDetails&&<button type="button" className="rk-entry-toggle" aria-expanded={open} aria-controls={detailsId} onClick={()=>setOpen(v=>!v)}>{open?"Hide details":"View details"}<ChevronDown size={14} className={open?"rk-chevron-open":""}/></button>}
    </div>
    {hasDetails&&<div id={detailsId} className="rk-entry-collapse" data-open={open} inert={!open}><div><div className="rk-entry-details pb-edu-details">
      {coursework.length>0&&<section><h4>{!refined&&<span className="pb-role-icon"><BookOpen size={18}/></span>}Relevant coursework</h4><div className="rk-tags">{coursework.map((s,i)=><span className="rk-tag" key={i}>{s}</span>)}</div></section>}
      {item.activities.trim()&&<section><h4>{!refined&&<span className="pb-role-icon pb-role-mode"><Users size={18}/></span>}Activities and societies</h4><p>{item.activities}</p></section>}
      {item.description.trim()&&<section><h4>{!refined&&<span className="pb-role-icon pb-overview-icon"><FileText size={18}/></span>}Description</h4><p>{item.description}</p></section>}
    </div></div></div>}
  </SurfaceCard>;
}

export function EducationSection({onEditingChange,onRecordsChange,dialogMode=false, refined=false, pageKey="onboarding/professional-background"}:{onEditingChange:(editing:boolean)=>void;onRecordsChange?:()=>void;dialogMode?:boolean;refined?:boolean;pageKey?:string}) {
  const [entries,setEntries]=useState(savedEducation);
  const [draft,setDraft]=useState(educationDraft);
  const [attempted,setAttempted]=useState(false);
  const [additional,setAdditional]=useState(!!(educationDraft?.coursework.length||educationDraft?.activities||educationDraft?.description));
  const [deleteTarget,setDeleteTarget]=useState<Education|null>(null);
  const additionalId=useId();
  function storeEntries(next:Education[]) {savedEducation=sortEducation(next);setEntries(savedEducation);}
  function storeDraft(next:Education|null) {educationDraft=next;setDraft(next);}
  function open(next:Education) {storeDraft(next);setAttempted(false);setAdditional(!!(next.coursework.length||next.activities||next.description));}
  useEffect(()=>{onEditingChange(!!draft);},[draft,onEditingChange]);
  useEffect(()=>{onRecordsChange?.();},[entries,onRecordsChange]);
  useEffect(()=>useTestData.getState().register(pageKey,{
    run(action) {
      setDeleteTarget(null);setAttempted(false);
      if(action==="populate") open({...sampleEducation()[0],id:draft?.id??crypto.randomUUID()});
      else {storeEntries(action==="samples"?sampleEducation():[]);storeDraft(null);}
    },
    importData(data) {const parsed=parseEducationData(data);storeEntries(parsed.entries);setDeleteTarget(null);setAttempted(false);if(parsed.draft)open(parsed.draft);else storeDraft(null);},
    exportData(){return {entries,draft};},
  }),[entries,draft,pageKey]);
  function cancel(){if(window.confirm("Discard changes to this education entry?")){storeDraft(null);setAttempted(false);}}
  function save(){
    if(!draft)return;
    setAttempted(true);
    if(!draft.institution.trim()||!draft.degree.trim()||!hasDate(draft.start)||(!draft.current&&(!hasDate(draft.end)||monthIndex(draft.end)<monthIndex(draft.start)))||gradeError(draft))return;
    const item=cleanEducation(draft);
    storeEntries(entries.some(e=>e.id===item.id)?entries.map(e=>e.id===item.id?item:e):[item,...entries]);storeDraft(null);setAttempted(false);
  }
  let formDialog: ReactNode = null;
  if(draft){
    const editing=entries.some(e=>e.id===draft.id);
    const update=<K extends keyof Education,>(key:K,value:Education[K])=>storeDraft({...draft,[key]:value});
    const scaled=draft.grading==="CGPA"||draft.grading==="GPA";
    const invalidEnd=!draft.current&&hasDate(draft.start)&&hasDate(draft.end)&&monthIndex(draft.end)<monthIndex(draft.start);
    const fields=<>
      <TextField label="Institution name" required value={draft.institution} onChange={e=>update("institution",e.target.value)} placeholder="Enter institution name" error={attempted&&!draft.institution.trim()?"Enter the institution name.":undefined} designId="education-institution"/>
      <div className="pb-pair">
        <TextField label="Degree / Qualification" required value={draft.degree} onChange={e=>update("degree",e.target.value)} placeholder="e.g. Bachelor of Engineering" error={attempted&&!draft.degree.trim()?"Enter your qualification.":undefined} designId="education-degree"/>
        <TextField label="Field of study" optional value={draft.field} onChange={e=>update("field",e.target.value)} placeholder="e.g. Computer Science" designId="education-field"/>
      </div>
      <TextField label="Location" optional value={draft.location} onChange={e=>update("location",e.target.value)} placeholder="e.g. Bengaluru, India" designId="education-location"/>
      <div className="pb-pair">
        <MonthYearField label="Start date" required value={draft.start} onChange={v=>update("start",v)} error={attempted&&!hasDate(draft.start)?"Select the start date.":undefined} designId="education-start"/>
        <MonthYearField label="End date" required disabled={draft.current} value={draft.end} onChange={v=>update("end",v)} error={invalidEnd?"End date cannot be before start date.":attempted&&!draft.current&&!hasDate(draft.end)?"Select the end date.":undefined} designId="education-end"/>
      </div>
      <Checkbox checked={draft.current} onChange={e=>update("current",e.target.checked)}>I am currently studying here</Checkbox>
      <hr/>
      <section className="pb-edu-form-section"><h3>{refined&&<GraduationCap size={18} aria-hidden="true"/>}Academic performance <small>(Optional)</small></h3>
        <div className="pb-pair">
          <SelectField label="Grading system" value={draft.grading} onChange={e=>{const grading=e.target.value as GradingSystem;storeDraft({...draft,grading,score:"",scale:grading==="CGPA"?"10":grading==="GPA"?"4":""});}} designId="education-grading">{gradingSystems.map(g=><option key={g}>{g}</option>)}</SelectField>
          {draft.grading!=="Not specified"&&<div className={scaled?"pb-edu-score-fields":"pb-edu-single-score"}>
            <TextField label={draft.grading==="Percentage"?"Percentage (%)":draft.grading==="Letter grade"?"Grade":"Score"} value={draft.score} onChange={e=>update("score",e.target.value)} placeholder={draft.grading==="Letter grade"?"e.g. A":draft.grading==="Percentage"?"e.g. 86":"Enter score"} inputMode={scaled||draft.grading==="Percentage"?"decimal":"text"} error={attempted?gradeError(draft)||undefined:undefined} designId="education-score"/>
            {scaled&&<><span className="pb-edu-score-slash">/</span><TextField label="Maximum scale" value={draft.scale} inputMode="decimal" onChange={e=>update("scale",e.target.value)} placeholder="e.g. 10" designId="education-scale"/></>}
          </div>}
        </div>
      </section>
      <hr/>
      <button type="button" className="pb-edu-additional-toggle" aria-expanded={additional} aria-controls={additionalId} onClick={()=>setAdditional(v=>!v)}><FileText size={20}/><strong>Additional academic details</strong><small>Optional</small><ChevronDown size={18} className={additional?"rk-chevron-open":""}/></button>
      {additional&&<div id={additionalId} className="pb-edu-form-section">
        <TagInput label="Relevant coursework" help={refined?"Include subjects that are relevant to your target role.":undefined} optional values={draft.coursework} onChange={v=>update("coursework",v)} placeholder="e.g. Data Structures"/>
        <TextAreaField label="Activities and societies" help={refined?"Mention clubs, leadership roles or extracurricular contributions.":undefined} optional rows={3} value={draft.activities} onChange={e=>update("activities",e.target.value)} placeholder="Describe academic or extracurricular activities" designId="education-activities"/>
        <TextAreaField label="Description" help={refined?"Highlight academic projects, research or other relevant achievements.":undefined} optional rows={3} value={draft.description} onChange={e=>update("description",e.target.value)} placeholder="Add any other relevant academic details" designId="education-description"/>
      </div>}
    </>;
    if(dialogMode)formDialog=<FormDialog title={editing?"Edit Education":"Add Education"} description="Tell us about your academic qualifications." submitLabel={editing?"Save changes":"Save education"} onSubmit={save} onCancel={cancel}><div className="pb-form">{fields}</div></FormDialog>;
    else return <form id="education-form" className="pb-form" noValidate onSubmit={e=>{e.preventDefault();save();}}>
      <div className="pb-form-heading"><span className="pb-edu-form-icon"><GraduationCap size={24}/></span><div><h2>{editing?"Edit Education":"Add Education"}</h2><p>Tell us about your academic qualifications.</p></div></div>
      {fields}
      <div className="pb-edu-form-actions"><button type="button" className="ob-form-back" onClick={cancel}><ArrowLeft size={18}/> Back</button><div><button type="button" className="ob-form-back" onClick={cancel}>Cancel</button><button type="submit" className="ob-form-next">{editing?"Save changes":"Save education"}</button></div></div>
    </form>;
  }
  return <>
    <div className="pb-section-heading"><div><h2>{refined&&<GraduationCap size={22} aria-hidden="true"/>}Education</h2><p>Add your academic qualifications and educational background.</p></div>{entries.length>0&&<button className="ob-form-next pb-add" type="button" onClick={()=>open(blankEducation())}><Plus size={18}/> Add education</button>}</div>
    {entries.length>0?<div className="pb-preview-list">{entries.map(item=><EducationCard refined={refined} key={item.id} item={item} onEdit={()=>open(item)} onDelete={()=>setDeleteTarget(item)}/>)}</div>:<EmptyState title="No education added yet" description="Add your qualifications to complete your academic profile."><button className="ob-form-next pb-add" type="button" onClick={()=>open(blankEducation())}><Plus size={18}/> Add education</button></EmptyState>}
    {formDialog}
    {deleteTarget&&<ConfirmDialog title="Delete education?" confirmLabel="Delete education" onCancel={()=>setDeleteTarget(null)} onConfirm={()=>{storeEntries(entries.filter(e=>e.id!==deleteTarget.id));setDeleteTarget(null);}}><div className="pb-delete-summary"><strong>{deleteTarget.degree}</strong><span>{deleteTarget.institution}</span></div><p>This qualification and its associated academic details will be removed.</p></ConfirmDialog>}
  </>;
}
