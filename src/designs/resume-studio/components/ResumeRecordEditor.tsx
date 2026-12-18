import { useId, useState } from "react";
import type { ComponentType, DragEvent } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, GripVertical, MoreHorizontal, Plus, Trash2, X } from "lucide-react";
import { FieldHint } from "../../../design-system/forms/FieldHint";
import { AiIcon } from "../../../design-system/icons/AiIcon";
import { createId, dateRange, definitions, record } from "../resume-data";
import type { FieldSpec, ResumeRecord, ResumeSection, ResumeSettings } from "../resume.types";

type FieldProps = {field:FieldSpec;value:string;onChange:(value:string)=>void;onPolish:()=>void;id:string;showHelp?:boolean};
type Props = {
  section: ResumeSection;
  showHelp?:boolean;
  icon: ComponentType<{size?:number;strokeWidth?:number;className?:string}>;
  Field: ComponentType<FieldProps>;
  settings: ResumeSettings;
  onChange: (records:ResumeRecord[])=>void;
  onPolish: (record:ResumeRecord,field:FieldSpec)=>void;
};

function move<T>(items:T[],from:number,to:number):T[]{
  if(from<0||to<0||from>=items.length||to>=items.length||from===to)return items;
  const next=[...items];
  const [item]=next.splice(from,1);
  next.splice(to,0,item);
  return next;
}

function BulletEditor({value,onChange,onPolish,label,help}:{value:string;onChange:(value:string)=>void;onPolish:()=>void;label:string;help?:string}){
  const helpId=useId();
  const lines=value.split("\n");
  const [drag,setDrag]=useState<number|null>(null);
  const [over,setOver]=useState<number|null>(null);
  const update=(index:number,text:string)=>onChange(lines.map((line,i)=>i===index?text.replace(/\r?\n/g," "):line).join("\n"));
  function reorder(from:number,to:number){onChange(move(lines,from,to).join("\n"));}
  function drop(event:DragEvent<HTMLDivElement>,index:number){
    event.preventDefault();event.stopPropagation();
    if(drag!==null)reorder(drag,index);
    setDrag(null);setOver(null);
  }
  return <div className="rs-bullet-editor">
    <div className="rs-bullet-heading"><h4>{label}</h4><button type="button" className="rs-polish" disabled={!value.trim()} onClick={onPolish}><AiIcon size={12}/> Polish with AI</button></div>
    {lines.map((line,index)=><div key={index} className="rs-bullet-row" data-over={over===index&&drag!==index} onDragOver={e=>{if(drag!==null){e.preventDefault();e.stopPropagation();setOver(index);}}} onDrop={e=>drop(e,index)}>
      <button className="rs-grip rs-bullet-grip" draggable type="button" aria-label={`Reorder bullet ${index+1}; use up or down arrow`} title="Drag or use up/down arrow to reorder" onKeyDown={e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();reorder(index,index+(e.key==="ArrowUp"?-1:1));}}} onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",String(index));e.dataTransfer.effectAllowed="move";setDrag(index);}} onDragEnd={e=>{e.stopPropagation();setDrag(null);setOver(null);}}><GripVertical size={14}/></button>
      <textarea aria-describedby={help?helpId:undefined} aria-label={`Bullet point ${index+1}`} rows={2} value={line} onChange={e=>update(index,e.target.value)} placeholder="Describe a responsibility or achievement" onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();}}}/>
      <button type="button" className="rs-bullet-remove" title="Remove bullet" aria-label={`Remove bullet ${index+1}`} onClick={()=>onChange(lines.filter((_,i)=>i!==index).join("\n"))}><X size={14}/></button>
    </div>)}
    {help&&<FieldHint id={helpId}>{help}</FieldHint>}
    <button type="button" className="rs-add-bullet" onClick={()=>onChange(value+"\n")}><Plus size={14}/> Add bullet point</button>
  </div>;
}

export function ResumeRecordEditor({section,icon:Icon,Field,settings,onChange,onPolish,showHelp=false}:Props){
  const spec=definitions[section.kind];
  const [active,setActive]=useState<string|null>(section.records[0]?.id??null);
  const [drag,setDrag]=useState<string|null>(null);
  const [over,setOver]=useState<string|null>(null);
  const openId=active===null?null:section.records.some(r=>r.id===active)?active:section.records[0]?.id;
  function patch(id:string,values:Record<string,string>,current?:boolean){
    onChange(section.records.map(r=>r.id===id?{...r,values:{...r.values,...values},...(current===undefined?{}:{current})}:r));
  }
  function reorder(from:number,to:number){onChange(move(section.records,from,to));}
  function add(){const next=record({},createId());onChange([...section.records,next]);setActive(next.id);}
  function remove(id:string){const next=section.records.filter(r=>r.id!==id);onChange(next);if(openId===id)setActive(next[0]?.id??null);}
  const isExperience=section.kind==="experience";
  const bulletKind=isExperience||section.kind==="projects"||section.kind==="volunteer";
  const heading=isExperience?"Employment details":section.kind==="education"?"Education details":section.kind==="projects"?"Project details":section.kind==="certifications"?"Certification details":"Entry details";
  return <div className="rs-record-list">
    {section.records.map((r,index)=>{
      const values=r.values,opened=openId===r.id;
      const primary=isExperience||section.kind==="education"?values.organization||values.title:values.title||values.organization;
      const secondary=isExperience||section.kind==="education"?values.title:values.organization;
      const initials=(primary||"").trim().split(/\s+/).slice(0,2).map(word=>word[0]?.toUpperCase()).join("");
      const current=isExperience&&!values.end&&(r.current??Boolean(values.start));
      const dates=dateRange(values,{...settings,dateFormat:"short"},section.kind,r.current);
      const description=spec.fields.find(f=>f.key==="description");
      const mainFields=spec.fields.filter(f=>!(bulletKind&&f.key==="description"));
      const name=primary||`New ${spec.singular}`;
      return <article key={r.id} className="rs-nested-record" data-open={opened} data-over={over===r.id&&drag!==r.id}
        onDragOver={e=>{if(drag){e.preventDefault();e.stopPropagation();setOver(r.id);}}}
        onDrop={e=>{if(!drag)return;e.preventDefault();e.stopPropagation();reorder(section.records.findIndex(x=>x.id===drag),index);setDrag(null);setOver(null);}}>
        <header className="rs-nested-head">
          <span className="rs-grip" draggable title="Drag to reorder entry" onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",r.id);e.dataTransfer.effectAllowed="move";setDrag(r.id);}} onDragEnd={e=>{e.stopPropagation();setDrag(null);setOver(null);}}><GripVertical size={14}/></span>
          <button className="rs-nested-toggle" type="button" aria-expanded={opened} onClick={()=>setActive(opened?null:r.id)}>
            <span className="rs-record-avatar">{initials||<Icon size={17}/>}</span>
            <span className="rs-record-info"><span className="rs-record-name"><strong title={name}>{name}</strong>{current&&<span className="rs-current-badge">Current</span>}</span>{secondary&&secondary!==primary&&<small title={secondary}>{secondary}</small>}{dates&&<small className="rs-record-dates">{dates}</small>}</span>
          </button>
          <details className="rs-section-menu"><summary aria-label={`Actions for ${name}`}><MoreHorizontal size={15}/></summary><div className="rs-menu" onClick={e=>{const details=e.currentTarget.closest("details");if(details)details.open=false;}}><button type="button" disabled={index===0} onClick={()=>reorder(index,index-1)}><ArrowUp size={14}/> Move up</button><button type="button" disabled={index===section.records.length-1} onClick={()=>reorder(index,index+1)}><ArrowDown size={14}/> Move down</button><button type="button" className="rs-danger" onClick={()=>remove(r.id)}><Trash2 size={14}/> Remove entry</button></div></details>
          <button className="rs-chevron" type="button" aria-label={`${opened?"Collapse":"Expand"} ${name}`} onClick={()=>setActive(opened?null:r.id)}>{opened?<ChevronUp size={15}/>:<ChevronDown size={15}/>}</button>
        </header>
        {opened&&<div className="rs-nested-body">
          <h4 className="rs-category-heading">{heading}</h4>
          <div className="rs-field-grid">{mainFields.map(f=>isExperience&&f.key==="end"&&current?<div key={f.key} className="rs-field"><div className="rs-field-label"><label htmlFor={`${r.id}-present`}>End date</label></div><input id={`${r.id}-present`} value="Present" readOnly disabled/></div>:<Field showHelp={showHelp} key={f.key} field={f} value={values[f.key]||""} id={`${section.id}-${r.id}-${f.key}`} onChange={v=>patch(r.id,{[f.key]:v})} onPolish={()=>onPolish(r,f)}/>)}{isExperience&&<label className="rs-current-toggle"><input type="checkbox" checked={current} onChange={e=>patch(r.id,e.target.checked?{end:""}:{},e.target.checked)}/> Currently working here</label>}</div>
          {bulletKind&&description&&<BulletEditor help={showHelp?description.help:undefined} value={values.description||""} onChange={v=>patch(r.id,{description:v})} onPolish={()=>onPolish(r,description)} label={isExperience?"Responsibilities & achievements":description.label}/>}
        </div>}
      </article>;
    })}
    <button type="button" className="rs-add-record" onClick={add}><Plus size={14}/> Add {isExperience?"work experience":spec.singular}</button>
  </div>;
}
