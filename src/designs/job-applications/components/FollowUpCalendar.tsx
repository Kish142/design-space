import {useId, useLayoutEffect, useRef, useState} from "react";
import {CalendarDays, ChevronLeft, ChevronRight, X} from "lucide-react";
import {FormField} from "../../../design-system/forms/FormControls";
import {localDate, formatDate} from "../application-data";

export function parseFollowUpDate(value:string):Date|null {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const date=new Date(value+"T12:00:00");
 return Number.isNaN(date.getTime())||localDate(date)!==value?null:date;
}
export function addCalendarDays(date:Date,days:number){const next=new Date(date);next.setDate(next.getDate()+days);return next;}
export function monthStart(date:Date){return new Date(date.getFullYear(),date.getMonth(),1,12);}
export function mondayOf(date:Date){return addCalendarDays(date,-((date.getDay()+6)%7));}
export function calendarMonth(date:Date){
 const first=monthStart(date),start=mondayOf(first);
 const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 const count=Math.ceil((((first.getDay()+6)%7)+days)/7)*7;
 return Array.from({length:count},(_,i)=>addCalendarDays(start,i));
}
export function relativeFollowUp(date:Date,today=new Date()){
 const day=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 const diff=day(date)-day(today);
 return {diff,label:diff===0?"Today":diff===1?"Tomorrow":diff>0?`In ${diff} days`:diff===-1?"Overdue by 1 day":`Overdue by ${-diff} days`};
}
const weekday=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export function FollowUpCalendar({value,onChange,onRemove,quick=true,label="Choose follow-up date"}:{value:string;onChange:(date:string)=>void;onRemove?:()=>void;quick?:boolean;label?:string}){
 const today=new Date(),todayKey=localDate(today);
 const [month,setMonth]=useState(()=>monthStart(parseFollowUpDate(value)??today));
 const setDate=(date:Date)=>{onChange(localDate(date));setMonth(monthStart(date));};
 const shift=(amount:number)=>setMonth(old=>new Date(old.getFullYear(),old.getMonth()+amount,1,12));
 return <div className="jfp-picker" data-design-id="follow-up-calendar">
  {quick&&<div className="jfp-quick" aria-label="Quick scheduling options">{[{label:"Tomorrow",days:1},{label:"In 3 days",days:3},{label:"Next week",days:7}].map(({label,days})=>{const date=addCalendarDays(today,days);return <button type="button" key={days} aria-pressed={value===localDate(date)} onClick={()=>setDate(date)}>{label}</button>})}</div>}
  <div className="jfp-month"><button type="button" aria-label="Previous month" onClick={()=>shift(-1)}><ChevronLeft size={19}/></button><strong aria-live="polite">{month.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</strong><button type="button" aria-label="Next month" onClick={()=>shift(1)}><ChevronRight size={19}/></button></div>
  <div className="jfp-calendar" role="group" aria-label={label}>
   {weekday.map(day=><span className="jfp-weekday" key={day}>{day}</span>)}
   {calendarMonth(month).map(date=>{const key=localDate(date);return <button type="button" key={key} className="jfp-date" data-outside={date.getMonth()!==month.getMonth()} data-today={key===todayKey} aria-label={date.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})} aria-current={key===todayKey?"date":undefined} aria-pressed={key===value} onClick={()=>setDate(date)}>{date.getDate()}</button>})}
  </div>
  <div className="jfp-selected" role="status"><span><CalendarDays size={15}/> Selected date</span><strong>{parseFollowUpDate(value)?formatDate(value):"Not scheduled"}</strong></div>
  {onRemove&&<button type="button" className="jfp-remove" onClick={onRemove}><X size={14}/> Remove reminder</button>}
 </div>;
}

export function FollowUpPreview({value,onEdit}:{value:string;onEdit:()=>void}){
 const date=parseFollowUpDate(value),today=new Date(),week=mondayOf(date??today),relative=date?relativeFollowUp(date,today):null;
 return <section className="jd-card jf-followup" data-design-id="job-detail-followup">
  <div className="jf-category"><span className="jd-ib" data-tone="blue"><CalendarDays size={17}/></span><h2>Next follow-up</h2></div>
  {date?<><div className="jf-date-summary"><div className="jf-date-tile" aria-hidden="true"><span>{date.toLocaleDateString("en-GB",{month:"short"})}</span><strong>{date.getDate()}</strong><small>{date.toLocaleDateString("en-GB",{weekday:"short"})}</small></div><div><strong>{date.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</strong><span className="jf-relative" data-overdue={relative!.diff<0}>{relative!.label}</span></div></div>
  <div className="jf-week" aria-label="Week of follow-up">{weekday.map((day,i)=>{const d=addCalendarDays(week,i),active=localDate(d)===value;return <div key={day} data-selected={active} aria-current={active?"date":undefined}><small>{day}</small><strong>{d.getDate()}</strong></div>})}</div></>:<div className="jf-unscheduled"><CalendarDays size={24}/><div><strong>No follow-up scheduled</strong><p>Set a reminder to check in with the recruiter.</p></div></div>}
  <div className="jf-followup-footer"><span>{date?"Follow up with recruiter":"Choose a follow-up date"}</span><button type="button" className="ja-outline" onClick={onEdit}>{date?"Change date":"Set date"}<ChevronRight size={14}/></button></div>
 </section>;
}

/** Calendar field for the application form. Draft selection is only committed with Apply date. */
export function ApplicationDateField({label,value,onChange,required=false}:{label:string;value:string;onChange:(date:string)=>void;required?:boolean}){
 const id=useId(),trigger=useRef<HTMLButtonElement>(null),popover=useRef<HTMLDivElement>(null);
 const [open,setOpen]=useState(false),[draft,setDraft]=useState(value),[calendarKey,setCalendarKey]=useState(0);
 const close=()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());};
 useLayoutEffect(()=>{
  if(!open)return;
  const panel=popover.current,anchor=trigger.current;
  if(!panel||!anchor)return;
  if(typeof panel.showPopover==="function")panel.showPopover();
  const position=()=>{
   const rect=anchor.getBoundingClientRect(),margin=10,gap=7;
   const width=Math.min(305,window.innerWidth-margin*2);
   panel.style.width=width+"px";
   const below=window.innerHeight-rect.bottom-gap-margin,above=rect.top-gap-margin;
   panel.style.maxHeight=Math.max(100,Math.max(above,below))+"px";
   const height=panel.getBoundingClientRect().height;
   const useAbove=below<height&&above>below;
   panel.style.left=Math.max(margin,Math.min(rect.right-width,window.innerWidth-width-margin))+"px";
   panel.style.top=Math.max(margin,Math.min(useAbove?rect.top-gap-height:rect.bottom+gap,window.innerHeight-height-margin))+"px";
  };
  position();
  const observer=typeof ResizeObserver!=="undefined"?new ResizeObserver(position):null;observer?.observe(panel);
  const outside=(event:PointerEvent)=>{const target=event.target as Node;if(!panel.contains(target)&&!anchor.contains(target))setOpen(false);};
  window.addEventListener("resize",position);document.addEventListener("scroll",position,true);document.addEventListener("pointerdown",outside,true);
  const selected=panel.querySelector<HTMLButtonElement>('.jfp-date[aria-pressed="true"]')??panel.querySelector<HTMLButtonElement>(".jfp-date[data-today=true]");selected?.focus({preventScroll:true});
  return()=>{observer?.disconnect();window.removeEventListener("resize",position);document.removeEventListener("scroll",position,true);document.removeEventListener("pointerdown",outside,true);if(typeof panel.hidePopover==="function"&&panel.matches(":popover-open"))panel.hidePopover();};
 },[open]);
 const toggle=()=>{if(open){close();return;}setDraft(value);setCalendarKey(k=>k+1);setOpen(true);};
 const apply=()=>{if(parseFollowUpDate(draft)){onChange(draft);close();}};
 return <FormField id={id} label={label} required={required} optional={!required}>
  <div className="jg-date-field" onKeyDown={event=>{if(open&&event.key==="Escape"){event.preventDefault();event.stopPropagation();close();}}}>
   <button ref={trigger} id={id} type="button" className="jg-date-trigger" aria-expanded={open} aria-controls={open?id+"-calendar":undefined} onClick={toggle}><span>{parseFollowUpDate(value)?formatDate(value):"Choose date"}</span><CalendarDays size={16}/></button>
   {open&&<div ref={popover} className="jg-date-popover" id={id+"-calendar"} popover="manual" role="group" aria-label={label+" calendar"}>
    <FollowUpCalendar key={calendarKey} value={draft} onChange={setDraft} quick={false} label={label}/>
    <div className="jg-date-footer"><button type="button" className="jg-date-text" onClick={()=>{setDraft(localDate());setCalendarKey(k=>k+1);}}>Today</button>{!required&&<button type="button" className="jg-date-text" onClick={()=>{onChange("");close();}}>Clear</button>}<span className="jg-date-choice" aria-live="polite">{parseFollowUpDate(draft)?formatDate(draft):"No date selected"}</span><button type="button" className="jg-date-apply" disabled={!parseFollowUpDate(draft)} onClick={apply}>Apply date</button></div>
   </div>}
  </div>
 </FormField>;
}
