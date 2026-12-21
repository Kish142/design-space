import {useState} from "react";
import {CalendarDays, ChevronLeft, ChevronRight, X} from "lucide-react";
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
export function FollowUpCalendar({value,onChange,onRemove}:{value:string;onChange:(date:string)=>void;onRemove?:()=>void}){
 const today=new Date(),todayKey=localDate(today);
 const [month,setMonth]=useState(()=>monthStart(parseFollowUpDate(value)??today));
 const setDate=(date:Date)=>{onChange(localDate(date));setMonth(monthStart(date));};
 const shift=(amount:number)=>setMonth(old=>new Date(old.getFullYear(),old.getMonth()+amount,1,12));
 return <div className="jfp-picker" data-design-id="follow-up-calendar">
  <div className="jfp-quick" aria-label="Quick scheduling options">{[{label:"Tomorrow",days:1},{label:"In 3 days",days:3},{label:"Next week",days:7}].map(({label,days})=>{const date=addCalendarDays(today,days);return <button type="button" key={days} aria-pressed={value===localDate(date)} onClick={()=>setDate(date)}>{label}</button>})}</div>
  <div className="jfp-month"><button type="button" aria-label="Previous month" onClick={()=>shift(-1)}><ChevronLeft size={19}/></button><strong aria-live="polite">{month.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</strong><button type="button" aria-label="Next month" onClick={()=>shift(1)}><ChevronRight size={19}/></button></div>
  <div className="jfp-calendar" role="group" aria-label="Choose follow-up date">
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
