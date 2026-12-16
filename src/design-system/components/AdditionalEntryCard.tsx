import { ActionGroup } from "./ActionGroup";
import { NumberAvatar } from "./NumberAvatar";
import { useId,useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
export function AdditionalEntryCard({number,thumbnail,title,subtitle,metadata,actions,children,onEdit,onDelete,compactDetails=false}:{number?:number;thumbnail?:ReactNode;compactDetails?:boolean;title:string;subtitle?:string;metadata?:ReactNode;actions?:ReactNode;children?:ReactNode;onEdit:()=>void;onDelete:()=>void}) {
 const [open,setOpen]=useState(false);const id=useId();
 const toggle=children&&<button type="button" className="rk-entry-toggle" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}>{open?"Hide details":"View details"}<ChevronDown size={14} className={open?"rk-chevron-open":""}/></button>;
 return <article className={"rk-additional-entry"+(thumbnail?" rk-additional-thumbnail":number!==undefined?" rk-additional-numbered":"")} data-design-id="additional-entry-card">
  {thumbnail&&compactDetails&&number!==undefined?<div className="rk-additional-thumbnail-wrap">{thumbnail}<span className="rk-additional-thumbnail-number"><NumberAvatar number={number}/></span></div>:thumbnail??(number!==undefined&&<NumberAvatar number={number}/>)}
  <div className="rk-additional-entry-main">
  <div className="rk-additional-entry-head"><div><h4>{title}</h4>{subtitle&&<p>{subtitle}</p>}{!compactDetails&&metadata&&<div className="rk-entry-meta">{metadata}</div>}</div><ActionGroup label={title} onEdit={onEdit} actions={[{label:"Delete",onSelect:onDelete,destructive:true}]} /></div>
  {compactDetails?(metadata||actions||children)&&<div className="rk-additional-entry-actions rk-additional-compact-row"><div className="rk-additional-compact-meta">{metadata&&<div className="rk-entry-meta">{metadata}</div>}{actions}</div>{toggle}</div>:(actions||children)&&<div className="rk-additional-entry-actions">{actions}<span className="rk-additional-spacer"/>{toggle}</div>}
  {children&&<div id={id} className="rk-entry-collapse" inert={!open} data-open={open}><div><div className="rk-entry-details">{children}</div></div></div>}
 </div>
 </article>;
}
