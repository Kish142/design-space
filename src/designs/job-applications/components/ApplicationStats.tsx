import { Award, BriefcaseBusiness, CalendarClock, CircleCheck, CircleX, Send } from "lucide-react";
import { countApplications, statusLabels, summaryStatuses } from "../application-data";
import type { ApplicationFilter, JobApplication } from "../application.types";
import { StatusIllustration } from "./StatusIllustration";
const icons={all:BriefcaseBusiness,applied:Send,shortlisted:CircleCheck,interviewing:CalendarClock,offer:Award,rejected:CircleX};
export function ApplicationStats({items,selected,onSelect}:{items:JobApplication[];selected:ApplicationFilter;onSelect:(value:ApplicationFilter)=>void}){
 return <div className="ja-stats" role="group" aria-label="Filter by application status">
   {summaryStatuses.map(status=>{const Icon=icons[status];return <button className="ja-stat" data-status={status} key={status} type="button" aria-pressed={selected===status} onClick={()=>onSelect(status)} data-design-id={`job-stat-${status}`}><StatusIllustration status={status}/><span className="ja-stat-label"><span className="ja-stat-icon"><Icon size={15}/></span>{status==="all"?"Total applications":status==="offer"?"Offers received":statusLabels[status]}</span><strong className="ja-stat-number">{countApplications(items,status)}</strong></button>;})}
 </div>;
}
