import { useId, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { proficiencyNames } from "../../../design-system/components/ProficiencyChip";
import type { Proficiency } from "../../../design-system/components/ProficiencyChip";
import { FieldHint } from "../../../design-system/forms/FieldHint";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { normalize } from "../../onboarding/pages/professional-background/skills/fixtures";
import { createId } from "../resume-data";
import type { ResumeSkill, ResumeSkillCategory } from "../resume.types";
import { appendSkillCategories, cloneSkillCategories } from "../skill-editor-data";

function Level({level}:{level:Proficiency}){
 return <span className="rs-skill-level" data-level={level} title={level?`Level ${level} · ${proficiencyNames[level]}`:proficiencyNames[0]}>{level?`Lvl ${level}`:"Unrated"}</span>;
}

function SkillChip({skill,onRemove}:{skill:ResumeSkill;onRemove:()=>void}){
 return <span className="rs-skill-chip" data-level={skill.level} title={`${skill.name} · ${proficiencyNames[skill.level]}`}><span>{skill.name}</span><Level level={skill.level}/><button type="button" title={`Remove ${skill.name}`} aria-label={`Remove ${skill.name}`} onClick={onRemove}><X size={13}/></button></span>;
}

type Props={categories:ResumeSkillCategory[];referenceCategories:ResumeSkillCategory[];onChange:(categories:ResumeSkillCategory[])=>void};
export function ResumeSkillEditor({categories,referenceCategories,onChange}:Props){
 const categoryHelpId=useId();
 const [editing,setEditing]=useState<string|null>(null);
 const [categoryName,setCategoryName]=useState("");
 const [adding,setAdding]=useState<string|null>(null);
 const [skillName,setSkillName]=useState("");
 const [error,setError]=useState("");
 const [skillError,setSkillError]=useState("");
 const [drag,setDrag]=useState<string|null>(null);
 const [over,setOver]=useState<string|null>(null);
 function changeCategory(id:string,update:(category:ResumeSkillCategory)=>ResumeSkillCategory){onChange(categories.map(c=>c.id===id?update(c):c));}
 function openCategory(id:string){setEditing(id);setCategoryName(categories.find(c=>c.id===id)?.name??"");setError("");}
 function saveCategory(){const name=categoryName.trim().replace(/\s+/g," ");if(!name){setError("Enter a category name.");return;}if(categories.some(c=>c.id!==editing&&normalize(c.name)===normalize(name))){setError("A category with this name already exists.");return;}if(editing==="new")onChange([...categories,{id:createId(),name,skills:[]}]);else if(editing)changeCategory(editing,c=>({...c,name}));setEditing(null);}
 function addSkill(category:ResumeSkillCategory){
   const name=skillName.trim().replace(/\s+/g," ");if(!name){setSkillError("Enter a skill name.");return;}
   if(category.skills.some(s=>normalize(s.name)===normalize(name))){setSkillError("This skill is already in the category.");return;}
   const sameCategory=referenceCategories.find(c=>normalize(c.name)===normalize(category.name))?.skills.find(s=>normalize(s.name)===normalize(name));
   const matches=referenceCategories.flatMap(c=>c.skills).filter(s=>normalize(s.name)===normalize(name));
   const level=sameCategory?.level??(matches.length===1?matches[0].level:0);
   changeCategory(category.id,c=>({...c,skills:[...c.skills,{id:createId(),name,level}]}));setSkillName("");setAdding(null);setSkillError("");
 }
 function reorder(id:string,target:number){const index=categories.findIndex(c=>c.id===id);if(index<0||target<0||target>=categories.length||index===target)return;const next=[...categories];const [item]=next.splice(index,1);next.splice(target,0,item);onChange(next);}
 function categoryForm(){return <div className="rs-skill-category-form">
   <div className="rs-field"><div className="rs-field-label"><label htmlFor="rs-skill-category-name">Category name</label></div><input id="rs-skill-category-name" aria-describedby={categoryHelpId} value={categoryName} placeholder="e.g. Programming Languages" onChange={e=>{setCategoryName(e.target.value);setError("");}} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();saveCategory();}}}/><FieldHint id={categoryHelpId}>Group related skills under a meaningful category.</FieldHint></div>
   {error&&<p className="rs-error" role="alert">{error}</p>}
   <div className="rs-skill-form-actions"><button type="button" className="rs-skill-cancel" onClick={()=>setEditing(null)}>Cancel</button><button type="button" className="rs-skill-submit" onClick={saveCategory}>{editing==="new"?"Add category":"Save name"}</button></div>
 </div>;}
 return <div className="rs-skill-editor" data-design-id="resume-skill-categories">
   <div className="rs-skill-summary"><span>{categories.length} {categories.length===1?"category":"categories"} · {categories.reduce((n,c)=>n+c.skills.length,0)} skills</span><span title="Proficiency is from your career profile and is only a reference when choosing skills.">Proficiency reference</span></div>
   {categories.map((c,index)=><article key={c.id} className="rs-skill-category" data-over={drag!==c.id&&over===c.id} onDragOver={e=>{if(drag){e.preventDefault();e.stopPropagation();setOver(c.id);}}} onDrop={e=>{if(drag){e.preventDefault();e.stopPropagation();reorder(drag,index);setDrag(null);setOver(null);}}}>
     <header className="rs-skill-category-head"><button draggable type="button" className="rs-grip" title="Drag or use arrow keys to reorder categories" aria-label={`Reorder ${c.name}`} onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",c.id);e.dataTransfer.effectAllowed="move";setDrag(c.id);}} onDragEnd={e=>{e.stopPropagation();setDrag(null);setOver(null);}} onKeyDown={e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();reorder(c.id,index+(e.key==="ArrowUp"?-1:1));}}}><GripVertical size={16}/></button><h4>{c.name}</h4><span className="rs-section-count">{c.skills.length}</span><details className="rs-section-menu"><summary aria-label={`Actions for ${c.name}`}><MoreHorizontal size={18}/></summary><div className="rs-menu" onClick={e=>{const d=e.currentTarget.closest("details");if(d)d.open=false;}}><button type="button" onClick={()=>openCategory(c.id)}><Pencil size={14}/> Rename category</button><button type="button" disabled={index===0} onClick={()=>reorder(c.id,index-1)}><ArrowUp size={14}/> Move up</button><button type="button" disabled={index===categories.length-1} onClick={()=>reorder(c.id,index+1)}><ArrowDown size={14}/> Move down</button><button type="button" className="rs-danger" onClick={()=>{onChange(categories.filter(x=>x.id!==c.id));if(editing===c.id)setEditing(null);if(adding===c.id)setAdding(null);}}><Trash2 size={14}/> Remove category</button></div></details></header>
     {editing===c.id&&categoryForm()}
     <div className="rs-skill-chip-list">{c.skills.map(s=><SkillChip key={s.id} skill={s} onRemove={()=>changeCategory(c.id,current=>({...current,skills:current.skills.filter(x=>x.id!==s.id)}))}/>)}{adding!==c.id&&<button type="button" className="rs-skill-add" onClick={()=>{setAdding(c.id);setSkillName("");setSkillError("");}}><Plus size={14}/> Add skill</button>}</div>
     {adding===c.id&&<div className="rs-skill-add-form"><input aria-label={`Skill name for ${c.name}`} autoFocus value={skillName} placeholder="Enter skill name" onChange={e=>{setSkillName(e.target.value);setSkillError("");}} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();addSkill(c);}if(e.key==="Escape"){setAdding(null);}}}/><button type="button" className="rs-skill-submit" onClick={()=>addSkill(c)}><Plus size={14}/> Add</button><button type="button" className="rs-chevron" aria-label="Cancel adding skill" onClick={()=>setAdding(null)}><X size={16}/></button>{skillError&&<p className="rs-error" role="alert">{skillError}</p>}</div>}
   </article>)}
   {editing==="new"?categoryForm():<button type="button" className="rs-add-record" onClick={()=>openCategory("new")}><Plus size={16}/> Add skill category</button>}
 </div>;
}

export function ResumeSkillImport({source,existing,profileName,onApply,onCancel}:{source:ResumeSkillCategory[];existing:ResumeSkillCategory[];profileName:string;onApply:(categories:ResumeSkillCategory[])=>void;onCancel:()=>void}){
 const key=(c:ResumeSkillCategory,s:ResumeSkill)=>c.id+":"+s.id;
 const [selected,setSelected]=useState<string[]>(()=>source.flatMap(c=>c.skills.map(s=>key(c,s))));
 const [mode,setMode]=useState<"append"|"replace">("append");
 const [error,setError]=useState("");
 const total=source.reduce((n,c)=>n+c.skills.length,0);
 const existingSkill=(c:ResumeSkillCategory,s:ResumeSkill)=>existing.find(x=>normalize(x.name)===normalize(c.name))?.skills.find(x=>normalize(x.name)===normalize(s.name));
 const selectedSkills=source.flatMap(c=>c.skills.filter(s=>selected.includes(key(c,s))).map(s=>({category:c,skill:s})));
 const alreadyAdded=selectedSkills.filter(({category,skill})=>{const old=existingSkill(category,skill);return old&&(skill.level===0||old.level===skill.level);}).length;
 const newOrUpdated=selectedSkills.length-alreadyAdded;
 function select(ids:string[],checked:boolean){setSelected(prev=>checked?[...new Set([...prev,...ids])]:prev.filter(id=>!ids.includes(id)));setError("");}
 function apply(){if(!selectedSkills.length){setError("Select at least one skill to import.");return;}const incoming=source.map(c=>({...c,skills:c.skills.filter(s=>selected.includes(key(c,s)))})).filter(c=>c.skills.length);onApply(mode==="append"?appendSkillCategories(existing,incoming):cloneSkillCategories(incoming));}
 return <FormDialog title="Import skills" description={`Choose categories and skills from ${profileName}. Proficiency is shown for reference.`} submitLabel={mode==="append"&&newOrUpdated===0&&selected.length?"Done — already added":`Import ${selected.length} skills`} submitDisabled={!selectedSkills.length} onSubmit={apply} onCancel={onCancel}>
   <div className="rs-dialog-check-head"><strong>{total} skills available</strong><button type="button" onClick={()=>select(source.flatMap(c=>c.skills.map(s=>key(c,s))),selected.length!==total)}>{selected.length===total?"Clear all":"Select all"}</button></div>
   {source.length?source.map(c=>{const ids=c.skills.map(s=>key(c,s));const all=ids.length>0&&ids.every(id=>selected.includes(id));return <section className="rs-skill-import-group" key={c.id}><label className="rs-skill-import-category"><input type="checkbox" checked={all} ref={el=>{if(el)el.indeterminate=!all&&ids.some(id=>selected.includes(id));}} onChange={e=>select(ids,e.target.checked)}/><strong>{c.name}</strong><span>{ids.filter(id=>selected.includes(id)).length}/{ids.length}</span></label><div className="rs-skill-import-list">{c.skills.map(s=><label key={s.id} className="rs-skill-import-option"><input type="checkbox" checked={selected.includes(key(c,s))} onChange={e=>select([key(c,s)],e.target.checked)}/><span>{s.name}{existingSkill(c,s)&&mode==="append"&&(s.level===0||existingSkill(c,s)?.level===s.level)&&<small className="rs-skill-already">Already added</small>}</span><Level level={s.level}/></label>)}</div></section>;}):<p className="rs-dialog-empty">No skills are available in this career profile.</p>}
   <label className="rs-select-label">How to import<select value={mode} onChange={e=>setMode(e.target.value as "append"|"replace")}><option value="append">Add to existing skills</option><option value="replace">Replace current skills</option></select></label>
   {mode==="append"&&selectedSkills.length>0&&<p className="rs-skill-import-summary">{newOrUpdated} new or updated · {alreadyAdded} already added. Existing skills will not be duplicated.</p>}
   {error&&<p className="rs-error" role="alert">{error}</p>}
 </FormDialog>;
}
