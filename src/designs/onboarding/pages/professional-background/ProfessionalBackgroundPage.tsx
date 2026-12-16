import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, ChevronDown, FileText, GraduationCap, Layers, ListChecks, MapPin, Monitor, Plus, Star, Trophy } from "lucide-react";
import { useOnboardingPath } from "../../OnboardingVariant";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingStepHeader } from "../../components/OnboardingStepHeader";
import { EntryCard } from "../../../../design-system/components/EntryCard";
import { FormDialog } from "../../../../design-system/components/FormDialog";
import { ConfirmDialog } from "../../../../design-system/components/ConfirmDialog";
import { EmptyState } from "../../../../design-system/components/EmptyState";
import { InfoNote } from "../../../../design-system/components/InfoNote";
import { Tabs } from "../../../../design-system/components/Tabs";
import { Checkbox, SelectField, TextAreaField, TextField } from "../../../../design-system/forms/FormControls";
import { MonthYearField, RadioCardGroup, RepeatableFieldList, SwitchField, TagInput } from "../../../../design-system/forms/AdvancedFields";
import type { MonthYear } from "../../../../design-system/forms/AdvancedFields";
import { useTestData } from "../../../../test-data/store";
import { blankExperience as blank, sampleExperiences, sampleExperienceTimeline, experienceGroupKey, parseExperienceData } from "./fixtures";
import type { Experience } from "./fixtures";
import { AdditionalSection } from "./additional/AdditionalSection";
import { EducationSection } from "./education/EducationSection";
import { SkillsSection } from "./skills/SkillsSection";
import { ExperienceTimeline } from "./ExperienceTimeline";
import "./professional-background.css";

let savedEntries: Experience[] = [];
export function getSavedExperiences() { return structuredClone(savedEntries); }
export function getSavedExperienceCount() { return savedEntries.length; }
let noExperienceDraft = false;
let unsaved: Experience | null = null;
const tabs = [
  { id: "experience", label: "Experience", icon: <BriefcaseBusiness size={20} /> },
  { id: "skills", label: "Skills", icon: <Star size={20} /> },
  { id: "education", label: "Education", icon: <GraduationCap size={20} /> },
  { id: "additional", label: "Additional", icon: <Layers size={20} /> },
];
const base = "/designs/onboarding/";
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatDate = (date: MonthYear) => months[Number(date.month) - 1] + " " + date.year;
const monthIndex = (date: MonthYear) => Number(date.year) * 12 + Number(date.month);
function duration(item: Experience) {
  const now = new Date();
  const end = item.current ? now.getFullYear() * 12 + now.getMonth() + 1 : monthIndex(item.end);
  const total = Math.max(1, end - monthIndex(item.start) + 1);
  const years = Math.floor(total / 12), remainder = total % 12;
  return [years ? years + (years === 1 ? " yr" : " yrs") : "", remainder ? remainder + (remainder === 1 ? " mo" : " mos") : ""].filter(Boolean).join(" ");
}
function ExperienceCard({ item, onEdit, onDelete }: { item: Experience; onEdit: () => void; onDelete: () => void }) {
  const [allSkills, setAllSkills] = useState(false);
  const skills = [...new Set(item.skills.map(skill => skill.trim()).filter(Boolean))];
  const responsibilities = item.responsibilities.filter(value => value.value.trim());
  const achievements = item.achievements.filter(value => value.value.trim());
  const hasRole = !!(item.employment.trim() || item.mode.trim());
  const hasLeft = hasRole || skills.length > 0;
  const hasRight = !!(item.summary.trim() || responsibilities.length || achievements.length);
  return <EntryCard title={item.job} name={item.company} onEdit={onEdit} onDelete={onDelete} metadata={<>
    {item.location.trim() && <><span><MapPin size={14} />{item.location}</span><span aria-hidden="true">·</span></>}
    <span><CalendarDays size={14} />{formatDate(item.start)} – {item.current ? "Present" : formatDate(item.end)} ({duration(item)})</span>
  </>}>
    {hasLeft || hasRight ? <div className={"pb-entry-details" + (hasLeft && hasRight ? " pb-entry-split" : "")}>
      {hasLeft && <aside className="pb-role-panel" data-design-id="experience-role-panel" data-design-tokens="--surface-card --border-default">
        {hasRole && <section>
          <h4 className="pb-panel-label">Role information</h4>
          <div className="pb-role-items">
            {item.employment.trim() && <div className="pb-role-item"><span className="pb-role-icon"><BriefcaseBusiness size={18} /></span><div><small>Employment type</small><p>{item.employment}</p></div></div>}
            {item.mode.trim() && <div className="pb-role-item"><span className="pb-role-icon pb-role-mode"><Monitor size={18} /></span><div><small>Work mode</small><p>{item.mode}</p></div></div>}
          </div>
        </section>}
        {skills.length > 0 && <section className={hasRole ? "pb-tech-section pb-tech-divider" : "pb-tech-section"}>
          <div className="pb-tech-heading"><h4 className="pb-panel-label">Tech stack</h4><small>{skills.length}</small></div>
          <div className="rk-tags">{skills.slice(0, allSkills ? skills.length : 6).map(skill => <span className="rk-tag" key={skill}>{skill}</span>)}</div>
          {skills.length > 6 && <button type="button" className="pb-tech-toggle" aria-expanded={allSkills} onClick={() => setAllSkills(value => !value)}>{allSkills ? "Show fewer skills" : "+" + (skills.length - 6) + " more skills"}<ChevronDown size={14} className={allSkills ? "rk-chevron-open" : ""} /></button>}
        </section>}
      </aside>}
      {hasRight && <div className="pb-role-narrative" data-design-id="experience-narrative">
        {item.summary.trim() && <section><h4><span className="pb-role-icon pb-overview-icon"><FileText size={18} /></span>Role overview</h4><p>{item.summary}</p></section>}
        {responsibilities.length > 0 && <section><h4><span className="pb-role-icon"><ListChecks size={18} /></span>Responsibilities</h4><ul className="pb-responsibility-list">{responsibilities.map(value => <li key={value.id}>{value.value}</li>)}</ul></section>}
        {achievements.length > 0 && <section className="pb-impact-panel" data-design-id="experience-impact" data-design-tokens="--warning-300 --warning-100"><h4><span className="pb-role-icon pb-impact-icon"><Trophy size={18} /></span>Achievements / Impact</h4><ul>{achievements.map(value => <li key={value.id}>{value.value}</li>)}</ul></section>}
      </div>}
    </div> : null}
  </EntryCard>;
}

export function ProfessionalBackgroundPage({embedded=false,refined=false,onEditingChange,onRecordsChange,pageKey="onboarding/professional-background"}:{embedded?:boolean;refined?:boolean;onEditingChange?:(editing:boolean)=>void;onRecordsChange?:()=>void;pageKey?:string}={}) {
  const navigate = useNavigate();
  const pagePath = useOnboardingPath();
  const [tab, setTab] = useState("experience");
  const [skillsEditing, setSkillsEditing] = useState(false);
  const [educationEditing, setEducationEditing] = useState(false);
  const [additionalEditing, setAdditionalEditing] = useState(false);
  const [editing, setEditing] = useState(unsaved !== null);
  const [entry, setEntry] = useState<Experience>(() => unsaved ?? blank());
  const [entries, setEntries] = useState(savedEntries);
  const [noExperience, setNoExperience] = useState(noExperienceDraft);
  const [attempted, setAttempted] = useState(false);
  const [promotionSource,setPromotionSource]=useState<Experience|null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);
  const isEditingExisting = entries.some(item => item.id === entry.id);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [dirty, setDirty] = useState(unsaved !== null);
  useEffect(() => {
    if (tab !== "experience") return;
    return useTestData.getState().register(pageKey, {
    run(action) {
      setTab("experience"); setAttempted(false); setDeleteTarget(null); setPendingTab(null); setPromotionSource(null);
      if (action === "populate") {
        const sample = { ...(refined?sampleExperienceTimeline():sampleExperiences())[0], id: editing ? entry.id : crypto.randomUUID() };
        unsaved = sample; setEntry(sample); setEditing(true); setDirty(true); return;
      }
      savedEntries = action === "samples" ? (refined?sampleExperienceTimeline():sampleExperiences()) : [];
      setEntries(savedEntries); noExperienceDraft = false; setNoExperience(false);
      unsaved = null; setEntry(blank()); setEditing(false); setDirty(false);
    },
    importData(data) {
      const imported = parseExperienceData(data); setPromotionSource(null);
      savedEntries = imported.entries; setEntries(savedEntries);
      noExperienceDraft = imported.noExperience; setNoExperience(noExperienceDraft);
      unsaved = imported.draft; setEntry(imported.draft ?? blank()); setEditing(!!imported.draft); setDirty(!!imported.draft);
      setTab("experience"); setAttempted(false); setDeleteTarget(null); setPendingTab(null);
    },
    exportData() { return { entries, draft: editing ? entry : null, noExperience }; },
  });
  }, [entries, entry, editing, noExperience, tab, pageKey, refined]);
  useEffect(()=>{onEditingChange?.(editing);},[editing,onEditingChange]);
  useEffect(()=>{onRecordsChange?.();},[entries,onRecordsChange]);
  function update<K extends keyof Experience>(key: K, value: Experience[K]) {
    const next = { ...entry, [key]: value }; setEntry(next); unsaved = next; setDirty(true);
  }
  function open() { setPromotionSource(null); const original=blank(); const next = refined?{...original,companyGroupId:original.id}:original; setEntry(next); unsaved = null; setDirty(false); setAttempted(false); setEditing(true); }
  function edit(item: Experience) { setPromotionSource(null); setEntry(item); unsaved = null; setDirty(false); setAttempted(false); setEditing(true); }
  function openPromotion(item:Experience) {
    const next={...blank(),company:item.company,companyGroupId:experienceGroupKey(item),isPromotion:true,location:item.location,employment:item.employment,mode:item.mode,current:item.current};
    setPromotionSource(item); setEntry(next); unsaved=null; setDirty(false); setAttempted(false); setEditing(true);
  }
  function remove(item: Experience) { savedEntries = entries.filter(value => value.id !== item.id); setEntries(savedEntries); setDeleteTarget(null); }
  function discard() { setPromotionSource(null); unsaved = null; setDirty(false); setEditing(false); setAttempted(false); }
  function changeTab(next: string) {
    if (next === tab) return;
    if ((tab === "skills" && skillsEditing) || (tab === "education" && educationEditing) || (tab === "additional" && additionalEditing)) return;
    if (editing && dirty) { setPendingTab(next); return; }
    discard(); setTab(next);
  }
  const startMissing = !entry.start.month || !entry.start.year;
  const endMissing = !entry.end.month || !entry.end.year;
  const invalidDates = !entry.current && !startMissing && !endMissing && Number(entry.end.year) * 12 + Number(entry.end.month) < Number(entry.start.year) * 12 + Number(entry.start.month);
  const invalidPromotion=!!promotionSource&&!startMissing&&(monthIndex(entry.start)<=monthIndex(promotionSource.start)||(!promotionSource.current&&monthIndex(entry.start)<monthIndex(promotionSource.end)));
  function save() {
    setAttempted(true);
    if (!entry.company.trim() || !entry.job.trim() || startMissing || (!entry.current && endMissing) || invalidDates || invalidPromotion) return;
    const clean = { ...entry, company: entry.company.trim(), job: entry.job.trim(), end: entry.current ? { month: "", year: "" } : entry.end, responsibilities: entry.responsibilities.filter(v => v.value.trim()), achievements: entry.achievements.filter(v => v.value.trim()) };
    const original=entries.find(item=>item.id===clean.id);
    if(original && (refined||original.companyGroupId) && original.company.trim().toLowerCase()!==clean.company.toLowerCase()){clean.companyGroupId=clean.id;clean.isPromotion=false;}
    let nextEntries=entries;
    if(promotionSource?.current){
      const startMonth=Number(clean.start.month),startYear=Number(clean.start.year);
      const previousEnd={month:String(startMonth===1?12:startMonth-1),year:String(startMonth===1?startYear-1:startYear)};
      nextEntries=nextEntries.map(item=>item.id===promotionSource.id?{...item,current:false,end:previousEnd}:item);
    }
    savedEntries = (isEditingExisting ? nextEntries.map(item => item.id === clean.id ? clean : item) : [clean, ...nextEntries]).sort((a,b) => Number(b.current) - Number(a.current) || monthIndex(b.start) - monthIndex(a.start)); setEntries(savedEntries); noExperienceDraft = false; setNoExperience(false); discard();
  }
  function cancel() { if (dirty) setPendingTab("cancel"); else discard(); }
  function next() {
    const i = tabs.findIndex(item => item.id === tab);
    if (i < tabs.length - 1) changeTab(tabs[i + 1].id); else navigate(pagePath(base + "career-preferences"));
  }
  const experienceFields = <>
            {promotionSource&&<InfoNote tone="info">Add a new role at {promotionSource.company}.{promotionSource.current?" Saving ends your previous current role in the month before this role starts.":""}</InfoNote>}
            <div className="pb-pair">
              <TextField label="Company name" required disabled={!!promotionSource} value={entry.company} onChange={e => update("company", e.target.value)} placeholder="Enter company name" error={attempted && !entry.company.trim() ? "Enter the company name." : undefined} designId="experience-company" />
              <TextField label="Job title" required value={entry.job} onChange={e => update("job", e.target.value)} placeholder="Enter job title" error={attempted && !entry.job.trim() ? "Enter your job title." : undefined} designId="experience-job" />
              <SelectField label="Employment type" optional value={entry.employment} onChange={e => update("employment", e.target.value)} designId="experience-employment"><option value="">Select employment type</option>{["Full-time", "Part-time", "Internship", "Contract", "Freelance", "Self-employed", "Apprenticeship", "Other"].map(v => <option key={v}>{v}</option>)}</SelectField>
              <TextField label="Location" optional value={entry.location} onChange={e => update("location", e.target.value)} placeholder="e.g. Bengaluru, India" designId="experience-location" />
            </div>
            <div className="pb-date-row">
              <MonthYearField label="Start date" required value={entry.start} onChange={v => update("start", v)} error={attempted && startMissing ? "Select the start date." : attempted&&invalidPromotion?"Enter a start date after the previous role started and not before it ended.":undefined} designId="experience-start" />
              <MonthYearField label="End date" required disabled={entry.current} value={entry.end} onChange={v => update("end", v)} error={!entry.current ? invalidDates ? "End date cannot be before start date." : attempted && endMissing ? "Select the end date." : undefined : undefined} designId="experience-end" />
              <div className="pb-current"><strong>Current role</strong><SwitchField label="I currently work here" checked={entry.current} onChange={v => update("current", v)} designId="experience-current" /></div>
            </div>
            <RadioCardGroup label="Work mode" options={["Remote", "Hybrid", "On-site"]} optional value={entry.mode} onChange={v => update("mode", v)} />
            <TagInput label="Tech stack" help={refined?"Include technologies and tools you used in this role.":undefined} optional values={entry.skills} onChange={v => update("skills", v)} />
            <hr />
            <TextAreaField label="Work summary" help={refined?"Briefly describe your role, the team and the scope of your work.":undefined} optional rows={4} value={entry.summary} onChange={e => update("summary", e.target.value)} placeholder="Provide a brief overview of your role, team and the work you performed." designId="experience-summary" />
            <RepeatableFieldList label="Responsibilities" help={refined?"Start each point with an action verb and describe your contribution.":undefined} itemLabel="responsibility" values={entry.responsibilities} onChange={v => update("responsibilities", v)} placeholder="Describe a key responsibility" />
            <RepeatableFieldList label="Achievements / Impact" help={refined?"Include measurable results, such as improved performance or reduced costs.":undefined} itemLabel="achievement" values={entry.achievements} onChange={v => update("achievements", v)} placeholder="Describe an achievement or impact">{!refined&&<InfoNote tone="info" designId="achievement-tip">Include measurable impact where possible, such as improving performance, reducing costs or leading a team.</InfoNote>}</RepeatableFieldList>
  </>;
  const content = <div className={embedded?"pb-embedded":"pb-page"}>
      {!embedded&&<OnboardingStepHeader step={3} title="Professional Background" description="Build your career profile with your experience, skills, education and achievements." />}
      <div className="pb-body">
        {!embedded&&<Tabs id="background" items={tabs} value={tab} onChange={changeTab} />}
        <section className="pb-panel" id="background-panel" role={embedded?undefined:"tabpanel"} aria-labelledby={embedded?undefined:"background-tab-" + tab} data-design-id="professional-background-panel">
          {tab === "experience" ? editing && !embedded ? <form id="experience-form" className="pb-form" noValidate onSubmit={e => { e.preventDefault(); save(); }}>
            <div className="pb-form-heading"><span><BriefcaseBusiness size={24} /></span><div><h2>{isEditingExisting ? "Edit Work Experience" : "Add Work Experience"}</h2><p>Tell us about your role and contributions.</p></div></div>
            {experienceFields}
          </form> : <>
            <div className="pb-section-heading"><div><h2>{refined&&<BriefcaseBusiness size={22} aria-hidden="true"/>}Work Experience</h2><p>Add your work experience, including internships and freelance work.</p></div>{entries.length > 0 && <button className="ob-form-next pb-add" type="button" onClick={open}><Plus size={18} /> Add experience</button>}</div>
            {entries.length ? refined?<ExperienceTimeline entries={entries} onEdit={edit} onDelete={setDeleteTarget} onPromotion={openPromotion}/>:<div className="pb-preview-list">{entries.map(item => <ExperienceCard key={item.id} item={item} onEdit={() => edit(item)} onDelete={() => setDeleteTarget(item)} />)}</div> : <EmptyState title={noExperience ? "Every career starts somewhere" : "No work experience added yet"} description={noExperience ? "You can build your profile with skills, education and projects." : "Add your first experience to build your professional background."}>
              <button type="button" className={noExperience ? "ob-form-back" : "ob-form-next pb-add"} onClick={open} data-design-id="add-experience"><Plus size={18} /> Add experience</button>
              <Checkbox checked={noExperience} onChange={e => { noExperienceDraft = e.target.checked; setNoExperience(e.target.checked); }}>I don't have work experience yet</Checkbox>
            </EmptyState>}
          </> : tab === "skills" ? <SkillsSection refined={refined} onEditingChange={setSkillsEditing} /> : tab === "education" ? <EducationSection refined={refined} onEditingChange={setEducationEditing} /> : <AdditionalSection refined={refined} onEditingChange={setAdditionalEditing} />}
        </section>
      </div>
      {!embedded&&<footer style={(tab === "skills" && skillsEditing) || (tab === "education" && educationEditing) ? {display:"none"} : undefined} className="ob-form-footer pb-footer" data-design-id="onboarding-footer">
        {editing ? <button type="button" className="ob-form-back" onClick={cancel}><ArrowLeft size={18} /> Back</button> : <Link className="ob-form-back" to={pagePath(base + "career-setup")}><ArrowLeft size={18} /> Back</Link>}
        <div>{editing ? <><button className="ob-form-back" type="button" onClick={cancel}>Cancel</button><button className="ob-form-next" type="submit" form="experience-form" data-design-id="save-experience">{isEditingExisting ? "Save changes" : "Save experience"}</button></> : <button className="ob-form-next" type="button" onClick={next}>{tab === "additional" ? "Continue" : "Next section"}<ArrowRight size={18} /></button>}</div>
      </footer>}
      {embedded&&editing&&<FormDialog title={promotionSource?"Add Internal Promotion":isEditingExisting?"Edit Work Experience":"Add Work Experience"} description="Tell us about your role and contributions." submitLabel={isEditingExisting?"Save changes":"Save experience"} onSubmit={save} onCancel={()=>{if(!dirty||window.confirm("Discard unsaved changes to this experience?"))discard();}}><div className="pb-form">{experienceFields}</div></FormDialog>}
      {deleteTarget && <ConfirmDialog title="Delete work experience?" confirmLabel="Delete experience" onCancel={() => setDeleteTarget(null)} onConfirm={() => remove(deleteTarget)}><div className="pb-delete-summary"><strong>{deleteTarget.job}</strong><span>{deleteTarget.company}</span></div><p>This experience and its associated work details will be removed from your career profile.</p></ConfirmDialog>}
      {pendingTab && <div className="pb-confirm" role="dialog" aria-modal="true" aria-labelledby="pb-discard-title"><div><h2 id="pb-discard-title">Discard unsaved changes?</h2><p>Your changes to this work experience haven't been saved.</p><div className="pb-confirm-actions"><button className="ob-form-back" type="button" onClick={() => { discard(); if (pendingTab !== "cancel") setTab(pendingTab); setPendingTab(null); }}>Discard changes</button><button className="ob-form-next" type="button" onClick={() => setPendingTab(null)}>Keep editing</button></div></div></div>}
    </div>;
  return embedded?content:<OnboardingLayout active={3} completed={2}>{content}</OnboardingLayout>;
}
