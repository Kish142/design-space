import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Files } from "lucide-react";
import type { ResumeSettings } from "../resume.types";

export const resumeTemplates = [
 {id:"modern",name:"Modern",description:"A clean, balanced layout for most roles.",tone:"green"},
 {id:"classic",name:"Professional",description:"A structured, formal layout for corporate roles.",tone:"blue"},
 {id:"compact",name:"Minimal",description:"A compact, distraction-free layout.",tone:"slate"},
 {id:"creative",name:"Creative",description:"An expressive look with a distinctive accent.",tone:"gold"},
] as const;
export const templateName = (id:ResumeSettings["template"]) => resumeTemplates.find(t=>t.id===id)?.name??"Modern";

export function ResumeTemplatePicker({value,onChange}:{value:ResumeSettings["template"];onChange:(value:ResumeSettings["template"])=>void}){
 const root=useRef<HTMLDivElement>(null);
 const trigger=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
   if(!open)return;
   const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
   const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);trigger.current?.focus();}};
   document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
   return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
 },[open]);
 return <div className="rs-template-picker" ref={root}>
   <button ref={trigger} type="button" className="rs-template-trigger" aria-label={`Resume template: ${templateName(value)}`} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Files size={15}/><span>{templateName(value)}</span><ChevronDown size={14}/></button>
   {open&&<div className="rs-template-dropdown" aria-label="Choose template" role="group">
     <h3>Choose template</h3>
     {resumeTemplates.map(t=><button type="button" className="rs-template-option" key={t.id} aria-pressed={value===t.id} onClick={()=>{onChange(t.id);setOpen(false);trigger.current?.focus();}}>
       <span className="rs-template-thumb" data-tone={t.tone} aria-hidden="true"><i/><b/><em/><em/><em/></span>
       <span className="rs-template-copy"><strong>{t.name}</strong><small>{t.description}</small></span>
       {value===t.id&&<span className="rs-template-selected"><Check size={12}/></span>}
     </button>)}
   </div>}
 </div>;
}
