import { useId, useState } from "react";
import { BriefcaseBusiness, CalendarDays, ChevronDown, FileText, ListChecks, MapPin, Monitor, Code2, Trophy, CircleCheck, TrendingUp } from "lucide-react";
import { ActionGroup } from "../../../../design-system/components/ActionGroup";
import { InitialsAvatar } from "../../../../design-system/components/InitialsAvatar";
import type { Experience } from "./fixtures";
import { experienceGroupKey } from "./fixtures";

const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const monthIndex=(date:Experience["start"])=>Number(date.year)*12+Number(date.month);
const format=(date:Experience["start"])=>months[Number(date.month)-1]+" "+date.year;
const currentMonth=()=>{const now=new Date();return now.getFullYear()*12+now.getMonth()+1;};
function duration(start:Experience["start"],end:number){
 const total=Math.max(1,end-monthIndex(start)+1);
 const years=Math.floor(total/12),remainder=total%12;
 return [years?years+(years===1?" year":" years"):"",remainder?remainder+(remainder===1?" month":" months"):""].filter(Boolean).join(" ");
}
function Details({item}:{item:Experience}){
 const responsibilities=item.responsibilities.filter(r=>r.value.trim()),achievements=item.achievements.filter(r=>r.value.trim());
 const skills=[...new Set(item.skills.map(s=>s.trim()).filter(Boolean))];
 return <div className="rk-entry-details pb-timeline-details">
  {item.summary&&<section><h4><FileText size={17} aria-hidden="true"/>Role overview</h4><p>{item.summary}</p></section>}
  {responsibilities.length>0&&<section><h4><ListChecks size={17} aria-hidden="true"/>Key responsibilities</h4><ul className="pb-timeline-bullets">{responsibilities.map(r=><li key={r.id}>{r.value}</li>)}</ul></section>}
  {skills.length>0&&<section><h4><Code2 size={17} aria-hidden="true"/>Technologies / skills</h4><div className="rk-tags">{skills.map(skill=><span className="rk-tag" key={skill}>{skill}</span>)}</div></section>}
  {achievements.length>0&&<section className="pb-timeline-achievements"><h4><Trophy size={17} aria-hidden="true"/>Key achievements</h4><ul>{achievements.map(a=><li key={a.id}><CircleCheck size={16} aria-hidden="true"/>{a.value}</li>)}</ul></section>}
 </div>;
}
function hasDetails(item:Experience){return !!(item.summary||item.responsibilities.length||item.skills.length||item.achievements.length);}
function RoleCard({item,promoted,initialOpen,onEdit,onDelete}:{item:Experience;promoted:boolean;initialOpen:boolean;onEdit:(item:Experience)=>void;onDelete:(item:Experience)=>void}){
 const [open,setOpen]=useState(initialOpen);const id=useId();
 return <article className="pb-timeline-role" data-open={open} data-design-id="experience-timeline-role">
  <div className="pb-timeline-marker"><small>{item.start.year}</small><i/></div>
  <header className="pb-timeline-role-head"><div className="pb-timeline-copy"><h4>{item.job}{promoted&&<span className="pb-timeline-promotion"><TrendingUp size={13} aria-hidden="true"/>Promoted</span>}</h4><div className="rk-entry-meta"><span><CalendarDays size={14}/>{format(item.start)} – {item.current?"Present":format(item.end)}</span>{item.employment&&<span><BriefcaseBusiness size={14}/>{item.employment}</span>}</div></div>
   <ActionGroup label={item.job} onEdit={()=>onEdit(item)} actions={[{label:"Delete role",destructive:true,onSelect:()=>onDelete(item)}]}/>
   {hasDetails(item)&&<button type="button" className="pb-timeline-toggle-icon" aria-expanded={open} aria-controls={id} aria-label={open?"Hide role details":"View role details"} onClick={()=>setOpen(v=>!v)}><ChevronDown size={20} className={open?"rk-chevron-open":""}/></button>}
  </header>
  {hasDetails(item)&&<div className="pb-timeline-role-body" id={id} hidden={!open}><Details item={item}/></div>}
 </article>;
}
function CompanyCard({roles,onEdit,onDelete,onPromotion}:{roles:Experience[];onEdit:(item:Experience)=>void;onDelete:(item:Experience)=>void;onPromotion:(item:Experience)=>void}){
 const latest=roles[0],earliest=roles[roles.length-1];
 const active=roles.some(r=>r.current);
 const end=active?currentMonth():Math.max(...roles.map(r=>monthIndex(r.end)));
 const [open,setOpen]=useState(false);const id=useId();
 return <article className="pb-timeline-company" data-current={active} data-design-id="experience-company">
  <div className="pb-timeline-marker"><small>{earliest.start.year}</small><i/></div>
  <div className="pb-timeline-company-head">
   <InitialsAvatar name={latest.company}/>
   <div className="pb-timeline-copy"><h3>{latest.company}{active&&<span className="pb-timeline-current">Current</span>}</h3><p>{latest.job}</p>
    <div className="rk-entry-meta"><span><CalendarDays size={14}/>{format(earliest.start)} – {active?"Present":format({month:String((end-1)%12+1),year:String(Math.floor((end-1)/12))})}</span>{latest.location&&<span><MapPin size={14}/>{latest.location}</span>}{latest.mode&&<span><Monitor size={14}/>{latest.mode}</span>}<span className="pb-timeline-duration">{duration(earliest.start,end)}</span></div>
   </div>
   <ActionGroup label={latest.company} onEdit={()=>onEdit(latest)} actions={[{label:"Add internal promotion",onSelect:()=>onPromotion(latest)},{label:"Delete "+(roles.length>1?"latest role":"experience"),destructive:true,onSelect:()=>onDelete(latest)}]}/>
  </div>
  {roles.length>1?<div className="pb-timeline-roles">{roles.map((role,i)=><RoleCard key={role.id} item={role} promoted={!!role.isPromotion} initialOpen={i===0} onEdit={onEdit} onDelete={onDelete}/>)}</div>:hasDetails(latest)&&<>
    <button type="button" className="rk-entry-toggle pb-timeline-single-toggle" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}>{open?"Hide details":"View details"}<ChevronDown size={14} className={open?"rk-chevron-open":""}/></button>
    <div id={id} hidden={!open}><Details item={latest}/></div>
  </>}
 </article>;
}
export function ExperienceTimeline({entries,onEdit,onDelete,onPromotion}:{entries:Experience[];onEdit:(item:Experience)=>void;onDelete:(item:Experience)=>void;onPromotion:(item:Experience)=>void}){
 const groups=new Map<string,Experience[]>();
 for(const entry of entries){const key=experienceGroupKey(entry);groups.set(key,[...(groups.get(key)??[]),entry]);}
 const companies=[...groups.entries()].map(([key,roles])=>({key,roles:roles.sort((a,b)=>monthIndex(b.start)-monthIndex(a.start))})).sort((a,b)=>Number(b.roles.some(r=>r.current))-Number(a.roles.some(r=>r.current))||monthIndex(b.roles[0].start)-monthIndex(a.roles[0].start));
 return <div className="pb-company-timeline">{companies.map(({key,roles})=><CompanyCard key={key} roles={roles} onEdit={onEdit} onDelete={onDelete} onPromotion={onPromotion}/>)}</div>;
}
