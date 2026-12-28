import { Award, BriefcaseBusiness, CalendarClock, CircleCheck, CircleX } from "lucide-react";
import { countApplications, statusLabels, summaryStatuses } from "../application-data";
import type { ApplicationFilter, ApplicationStatus, JobApplication } from "../application.types";
import { StatusIllustration } from "./StatusIllustration";

const icons={all:BriefcaseBusiness,shortlisted:CircleCheck,interviewing:CalendarClock,offer:Award,rejected:CircleX};
const groups=[
  {id:"progress",title:"In progress",icon:CalendarClock,illustration:"interviewing",statuses:["shortlisted","interviewing"]},
  {id:"outcomes",title:"Outcomes",icon:Award,illustration:"outcomes",statuses:["offer","rejected"]},
] as const;

const label=(status:ApplicationFilter)=>status==="all"?"Total applications":status==="offer"?"Offers received":statusLabels[status];

export function ApplicationStats({items,selected,onSelect}:{items:JobApplication[];selected:ApplicationFilter;onSelect:(value:ApplicationFilter)=>void}){
  function count(status:ApplicationStatus|"all"){return countApplications(items,status);}
  return <div className="ja-stats" role="group" aria-label="Filter by application status">
    {summaryStatuses.map(status=>{
      const Icon=icons[status];
      return <button className="ja-stat" data-status={status} key={status} type="button" aria-pressed={selected===status} onClick={()=>onSelect(status)} data-design-id={`job-stat-${status}`}>
        <StatusIllustration status={status}/>
        <span className="ja-stat-label"><span className="ja-stat-icon"><Icon size={14}/></span>{label(status)}</span>
        <strong className="ja-stat-number">{count(status)}</strong>
      </button>;
    })}
    {groups.map(group=>{
      const Icon=group.icon;
      return <section key={group.id} className="ja-stat ja-stat-group" data-status={group.id} aria-label={group.title} data-design-id={`job-stat-${group.id}`}>
        <StatusIllustration status={group.illustration}/>
        <div className="ja-stat-label"><span className="ja-stat-icon"><Icon size={14}/></span>{group.title}</div>
        <div className="ja-stat-metrics">
          {group.statuses.map(status=><button type="button" className="ja-stat-metric" key={status} aria-pressed={selected===status} onClick={()=>onSelect(status)}>
            <strong className="ja-stat-number">{count(status)}</strong>
            <span>{label(status)}</span>
          </button>)}
        </div>
      </section>;
    })}
  </div>;
}
