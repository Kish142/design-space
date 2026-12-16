import { useEffect, useId, useRef, useState } from "react";
import { Ellipsis, Pencil } from "lucide-react";
import "./action-group.css";

export type RecordAction = { label: string; onSelect: () => void; destructive?: boolean };
export function ActionGroup({label,onEdit,actions=[]}:{label:string;onEdit?:()=>void;actions?:RecordAction[]}) {
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const menuId=useId();
  useEffect(()=>{
    if(!open)return;
    const close=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener("pointerdown",close);
    return ()=>document.removeEventListener("pointerdown",close);
  },[open]);
  if(!onEdit&&!actions.length)return null;
  return <div className="rk-action-root" ref={root} onKeyDown={event=>{if(event.key==="Escape"&&open){event.stopPropagation();setOpen(false);trigger.current?.focus();}}} data-design-id="record-action-group">
    <div className="rk-action-group" role="group" aria-label={label+" actions"} data-design-tokens="--surface-card --border-strong --text-secondary">
      {onEdit&&<button type="button" aria-label={"Edit "+label} title={"Edit "+label} onClick={()=>{setOpen(false);onEdit();}}><Pencil size={18}/></button>}
      {onEdit&&actions.length>0&&<span className="rk-action-divider" aria-hidden="true"/>}
      {actions.length>0&&<button type="button" ref={trigger} aria-label={"More actions for "+label} title="More actions" aria-expanded={open} aria-controls={open?menuId:undefined} onClick={()=>setOpen(v=>!v)}><Ellipsis size={20}/></button>}
    </div>
    {open&&<div className="rk-action-menu" id={menuId}>{actions.map(action=><button type="button" key={action.label} className={action.destructive?"rk-action-danger":undefined} onClick={()=>{setOpen(false);trigger.current?.focus();action.onSelect();}}>{action.label}</button>)}</div>}
  </div>;
}
