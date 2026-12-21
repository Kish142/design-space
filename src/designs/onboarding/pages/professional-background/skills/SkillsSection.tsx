import { ActionGroup } from "../../../../../design-system/components/ActionGroup";
import { SurfaceCard } from "../../../../../design-system/components/SurfaceCard";
import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { Cpu, Wrench, Users, Languages, Folder, Plus, Trash2, Layers, ChevronDown, Star } from "lucide-react";
import { ProficiencyChip, proficiencyNames } from "../../../../../design-system/components/ProficiencyChip";
import type { Proficiency } from "../../../../../design-system/components/ProficiencyChip";
import { EmptyState } from "../../../../../design-system/components/EmptyState";
import { FieldHint } from "../../../../../design-system/forms/FieldHint";
import { InfoNote } from "../../../../../design-system/components/InfoNote";
import { FormDialog } from "../../../../../design-system/components/FormDialog";
import { ConfirmDialog } from "../../../../../design-system/components/ConfirmDialog";
import { TextField, SelectField } from "../../../../../design-system/forms/FormControls";
import { useTestData } from "../../../../../test-data/store";
import { blankSkill, normalize, parseSkillsData, sampleCategories, suggestions } from "./fixtures";
import type { SkillCategory, SkillDraft, Skill } from "./fixtures";
import "./skills.css";

const skillStorageKey="reskit:career-library:skill-categories-v1";
let storedCategories: SkillCategory[] = [];
let hasStoredCategories=false;
try { const raw=localStorage.getItem(skillStorageKey);if(raw!==null){storedCategories=parseSkillsData({categories:JSON.parse(raw),draft:null}).categories;hasStoredCategories=true;} } catch { /* use session data */ }
export function hasSavedSkillCategories(){return hasStoredCategories;}
export function getSavedSkillCategories() { return structuredClone(storedCategories); }
export function addConfirmedCareerSkill(name:string,category:string,level:Proficiency){
 const key=normalize(name),groupName=category.trim().replace(/\s+/g," ");if(!key||!groupName)return false;
 const next=hasStoredCategories?structuredClone(storedCategories):sampleCategories();
 // Do not duplicate a skill across categories or silently replace its existing proficiency.
 if(next.some(c=>c.skills.some(s=>normalize(s.name)===key))){if(!hasStoredCategories){storedCategories=next;hasStoredCategories=true;window.dispatchEvent(new Event("reskit:confirmed-career-skill"));try{localStorage.setItem(skillStorageKey,JSON.stringify(next));}catch{return false;}}return true;}
 let group=next.find(c=>normalize(c.name)===normalize(groupName));if(!group){group={id:crypto.randomUUID(),name:groupName,skills:[]};next.push(group);}
 group.skills.push({id:crypto.randomUUID(),name:name.trim(),level});storedCategories=next;hasStoredCategories=true;window.dispatchEvent(new Event("reskit:confirmed-career-skill"));
 try{localStorage.setItem(skillStorageKey,JSON.stringify(next));return true;}catch{return false;}
}
export function getSavedSkillCount() { return storedCategories.reduce((total, category) => total + category.skills.length, 0); }
let storedDraft: SkillDraft | null = null;
const icons = { "technical skills": Cpu, "tools & platforms": Wrench, "soft skills": Users, languages: Languages };
function CategoryCard({ category, onEdit, onAdd, onDelete }: { category: SkillCategory; onEdit: () => void; onAdd: () => void; onDelete: () => void }) {
  const [expanded,setExpanded] = useState(false);
  const name = normalize(category.name);
  const Icon = icons[name as keyof typeof icons] ?? Folder;
  const tone = name === "technical skills" ? "info" : name === "tools & platforms" ? "teal" : name === "soft skills" ? "violet" : "neutral";
  return <SurfaceCard className="pb-skill-card" data-design-id="skill-category-card">
    <header><span className={"pb-skill-icon pb-skill-icon-" + tone}><Icon size={20} /></span><div className="pb-skill-card-title"><h3>{category.name}</h3><small>{category.skills.length} {category.skills.length === 1 ? "skill" : "skills"}</small></div>
      <ActionGroup label={category.name} onEdit={onEdit} actions={[{label:"Add skills",onSelect:onAdd},{label:"Delete category",onSelect:onDelete,destructive:true}]} />
    </header>
    <div className="pb-skill-content" data-design-id="skill-content-panel"><div className="pb-skill-chips">{category.skills.slice(0,expanded ? category.skills.length : 12).map(s => <ProficiencyChip key={s.id} name={s.name} level={s.level} />)}</div>
    {category.skills.length > 12 && <button type="button" className="pb-tech-toggle" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? "Show fewer skills" : "+" + (category.skills.length - 12) + " more skills"}<ChevronDown size={13} className={expanded ? "rk-chevron-open" : ""} /></button>}
    </div>
  </SurfaceCard>;
}
export function SkillsSection({ onEditingChange, onRecordsChange, dialogMode=false, refined=false, pageKey="onboarding/professional-background" }: { onEditingChange: (editing: boolean) => void; onRecordsChange?:()=>void; dialogMode?:boolean;refined?:boolean;pageKey?:string }) {
  const [categories,setCategories] = useState(storedCategories);
  const [draft,setDraft] = useState(storedDraft);
  const [attempted,setAttempted] = useState(false);
  const [error,setError] = useState("");
  const [deleteTarget,setDeleteTarget] = useState<SkillCategory | null>(null);
  const listId = useId();
  function updateDraft(next: SkillDraft | null) { storedDraft = next; setDraft(next); setError(""); }
  function updateCategories(next: SkillCategory[]) { storedCategories = next; hasStoredCategories=true;try{localStorage.setItem(skillStorageKey,JSON.stringify(next));}catch{/* use session data */}setCategories(next); }
  useEffect(()=>{const refresh=()=>setCategories(storedCategories);window.addEventListener("reskit:confirmed-career-skill",refresh);return()=>window.removeEventListener("reskit:confirmed-career-skill",refresh);},[]);
  useEffect(() => { onEditingChange(!!draft); }, [draft, onEditingChange]);
  useEffect(()=>{onRecordsChange?.();},[categories,onRecordsChange]);
  useEffect(() => useTestData.getState().register(pageKey, {
    run(action) {
      setAttempted(false); setDeleteTarget(null);
      if (action === "populate") {
        const sample = sampleCategories()[0];
        const target = categories.find(c => normalize(c.name) === normalize(sample.name));
        updateDraft({ category: target?.name ?? sample.name, targetId: target?.id ?? null, mode: "add", skills: sample.skills.filter(s => !target?.skills.some(t => normalize(t.name) === normalize(s.name))).map(s => ({...s,id:crypto.randomUUID()})).concat(target && sample.skills.every(s => target.skills.some(t => normalize(t.name) === normalize(s.name))) ? [{...blankSkill(),name:"Accessibility",level:3}] : []) });
      } else { updateCategories(action === "samples" ? sampleCategories() : []); updateDraft(null); }
    },
    importData(data) { const parsed = parseSkillsData(data); updateCategories(parsed.categories); updateDraft(parsed.draft); setAttempted(false); setDeleteTarget(null); },
    exportData() { return { categories, draft }; },
  }), [categories,draft,pageKey]);
  function open(category?: SkillCategory, mode: "add" | "edit" = "add") {
    setAttempted(false); updateDraft({ category:category?.name ?? "", targetId:category?.id ?? null, mode, skills: mode === "edit" && category ? category.skills.map(s=>({...s})) : [blankSkill()] });
  }
  function save() {
    if (!draft) return;
    setAttempted(true);
    const name = draft.category.trim().replace(/\s+/g," ");
    const rows = draft.skills.map(s => ({...s,name:s.name.trim().replace(/\s+/g," ")}));
    if (!name || !rows.length || rows.some(s=>!s.name)) { setError("Enter a category and a name for every skill."); return; }
    const existing = categories.find(c=>normalize(c.name)===normalize(name));
    const target = draft.mode === "edit" ? categories.find(c=>c.id===draft.targetId) : existing;
    if (draft.mode === "edit" && existing && existing.id !== draft.targetId) { setError("A category with this name already exists."); return; }
    const combined = draft.mode === "edit" ? rows : [...(target?.skills ?? []),...rows];
    if (new Set(combined.map(s=>normalize(s.name))).size !== combined.length) { setError("Each skill can appear only once within a category."); return; }
    const next = {id:target?.id ?? crypto.randomUUID(),name:target && draft.mode==="add" ? target.name : name,skills:combined};
    updateCategories(target ? categories.map(c=>c.id===target.id?next:c) : [...categories,next]); updateDraft(null); setAttempted(false);
  }
  function changeSkill(id: string, patch: Partial<Skill>) { if(draft) updateDraft({...draft,skills:draft.skills.map(s=>s.id===id?{...s,...patch}:s)}); }
  let formDialog: ReactNode = null;
  if (draft) {
    const choices = [...new Map([...categories.map(c=>c.name),...suggestions].map(n=>[normalize(n),n])).values()];
    const matches = choices.filter(n=>normalize(n).includes(normalize(draft.category)));
    const fields=<>
      <TextField label="Skill category" required value={draft.category} list={listId} onChange={e=>updateDraft({...draft,category:e.target.value})} placeholder="Select or create a category" error={attempted&&!draft.category.trim()?"Enter a category name.":undefined} help="Select a suggested category or type a new one." designId="skill-category-input"/>
      <datalist id={listId}>{matches.map(n=><option key={n} value={n}/>)}</datalist>
      <div className="pb-skill-form-panel"><div className="pb-skill-form-title"><h3>{refined&&<Layers size={16} aria-hidden="true"/>}Skills</h3><small>{draft.skills.length} {draft.skills.length===1?"skill":"skills"}</small></div>
        {draft.skills.map((s,i)=><div className="pb-skill-form-row" key={s.id}>
          <TextField label="Skill name" required value={s.name} placeholder="e.g. React" onChange={e=>changeSkill(s.id,{name:e.target.value})} error={attempted&&!s.name.trim()?"Enter a skill name.":undefined} designId="skill-name"/>
          <SelectField label="Proficiency" optional value={String(s.level)} onChange={e=>changeSkill(s.id,{level:Number(e.target.value) as Proficiency})} designId="skill-proficiency">{proficiencyNames.map((n,index)=><option key={index} value={index}>{index?"Level "+index+" — "+n:n}</option>)}</SelectField>
          <button className="pb-skill-row-delete" type="button" aria-label={"Remove skill "+(i+1)} disabled={draft.skills.length===1} onClick={()=>updateDraft({...draft,skills:draft.skills.filter(v=>v.id!==s.id)})}><Trash2 size={16}/></button>
        </div>)}
        <button type="button" className="ob-form-back pb-skill-add-row" onClick={()=>updateDraft({...draft,skills:[...draft.skills,blankSkill()]})}><Plus size={14}/> Add another skill</button>
      </div>
      {error&&<p className="pb-skill-error" role="alert">{error}</p>}
      {refined?<FieldHint>Choose a proficiency level that reflects your current abilities.</FieldHint>:<InfoNote tone="info">Choose a proficiency level that reflects your current abilities.</InfoNote>}
    </>;
    if(dialogMode)formDialog=<FormDialog title={draft.mode==="edit"?"Edit category":"Add skills"} description="Organize your skills and define your proficiency." submitLabel={draft.mode==="edit"?"Save changes":"Save skills"} onSubmit={save} onCancel={()=>{if(window.confirm("Discard changes to these skills?"))updateDraft(null);}}><div className="pb-form">{fields}</div></FormDialog>;
    else return <form id="skills-form" className="pb-form" noValidate onSubmit={e=>{e.preventDefault();save();}}>
      <div className="pb-form-heading"><span className="pb-skills-form-icon"><Layers size={22}/></span><div><h2>{draft.mode==="edit"?"Edit category":"Add skills"}</h2><p>Organize your skills and define your proficiency.</p></div></div>
      {fields}
      <div className="pb-skill-form-actions"><button type="button" className="ob-form-back" onClick={()=>{if(window.confirm("Discard changes to these skills?"))updateDraft(null);}}>Cancel</button><button type="submit" className="ob-form-next">{draft.mode==="edit"?"Save changes":"Save skills"}</button></div>
    </form>;
  }
  const count=categories.reduce((n,c)=>n+c.skills.length,0);
  return <>
    <div className="pb-section-heading"><div><h2>{refined&&<Layers size={20} aria-hidden="true"/>}Skills</h2><p>Showcase your key skills, tools and areas of expertise.</p></div>{categories.length>0&&<button type="button" className="ob-form-next pb-add" onClick={()=>open()}><Plus size={16}/> Add skills</button>}</div>
    {categories.length>0?<div className="pb-skills-list"><div className="pb-skill-summary" data-design-id="skills-summary" aria-label="Skills summary"><div className="pb-skill-metric"><span className="pb-skill-metric-icon"><Star size={16} aria-hidden="true"/></span><div><strong>{count}</strong><span>Total skills</span></div></div><div className="pb-skill-metric"><span className="pb-skill-metric-icon pb-skill-metric-category"><Layers size={16} aria-hidden="true"/></span><div><strong>{categories.length}</strong><span>{categories.length===1?"Category":"Categories"}</span></div></div></div>{categories.map(c=><CategoryCard key={c.id} category={c} onEdit={()=>open(c,"edit")} onAdd={()=>open(c)} onDelete={()=>setDeleteTarget(c)}/>)}</div>:<EmptyState title="No skills added yet" description="Add your skills and organize them into categories."><button type="button" className="ob-form-next pb-add" onClick={()=>open()}><Plus size={16}/> Add skills</button></EmptyState>}
    {formDialog}
    {deleteTarget&&<ConfirmDialog title="Delete skill category?" confirmLabel="Delete category" onCancel={()=>setDeleteTarget(null)} onConfirm={()=>{updateCategories(categories.filter(c=>c.id!==deleteTarget.id));setDeleteTarget(null);}}><p><strong>{deleteTarget.name}</strong> and all {deleteTarget.skills.length} associated skills will be removed.</p></ConfirmDialog>}
  </>;
}
