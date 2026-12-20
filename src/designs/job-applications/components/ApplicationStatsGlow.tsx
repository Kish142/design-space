import { useId } from "react";
import { countApplications, statusLabels, summaryStatuses } from "../application-data";
import type { ApplicationFilter, JobApplication } from "../application.types";
import "./application-stats-glow.css";

type SummaryStatus=typeof summaryStatuses[number];
/* Light, base and dark stops for each status object. Values reuse ResKit tokens where one exists. */
const tones:Record<SummaryStatus,{light:string;base:string;dark:string}>={
  all:{light:"#A9DCC4",base:"#218653",dark:"#044635"},
  shortlisted:{light:"#9FE3D8",base:"#087A70",dark:"#065B53"},
  interviewing:{light:"#C8DCE3",base:"#476B77",dark:"#2F4C56"},
  offer:{light:"#FCE3B0",base:"#D9962F",dark:"#8E5A12"},
  rejected:{light:"#F9CDD1",base:"#D34B53",dark:"#AF303B"},
};
/* Design C uses a soft violet for Interviewing (violet-100 / violet-200 tokens). */
const violet={light:"#DDD2FA",base:"#8F6BDB",dark:"#6D40CB"};
const label=(status:ApplicationFilter)=>status==="all"?"Total applications":status==="offer"?"Offers received":statusLabels[status];
const weekAgo=()=>{const d=new Date();d.setDate(d.getDate()-7);return d.toISOString();};

function recentCount(items:JobApplication[],status:SummaryStatus){
  const since=weekAgo();
  if(status==="all")return items.filter(a=>a.appliedDate>=since.slice(0,10)).length;
  return items.filter(a=>a.history.some(h=>h.status===status&&h.at>=since)).length;
}

export function GlowObject({status,violetInterview=false}:{status:SummaryStatus;violetInterview?:boolean}){
  const uid=useId().replace(/:/g,"");
  const {light,base,dark}=violetInterview&&status==="interviewing"?violet:tones[status];
  const fill=`url(#g${uid})`,shine=`url(#h${uid})`;
  let body;
  switch(status){
    case "all":
      body=<><path d="M38 26v-6a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v6" fill="none" stroke={dark} strokeWidth="5"/><rect x="14" y="26" width="72" height="56" rx="12" fill={fill}/><rect x="14" y="48" width="72" height="6" fill={dark} opacity=".25"/><rect x="20" y="30" width="60" height="14" rx="7" fill={shine}/><rect x="43" y="44" width="14" height="14" rx="4" fill="#FFDA5E" stroke={dark} strokeWidth="1.5"/></>;break;
    case "shortlisted":
      body=<><circle cx="50" cy="50" r="34" fill={fill}/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2"/><ellipse cx="44" cy="30" rx="18" ry="9" fill={shine}/><path d="m36 51 10 10 19-21" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/><path d="M84 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={base}/><circle cx="16" cy="76" r="3" fill={light}/></>;break;
    case "interviewing":
      body=<><rect x="14" y="20" width="62" height="62" rx="12" fill={fill}/><rect x="14" y="20" width="62" height="18" rx="12" fill={dark}/><rect x="14" y="30" width="62" height="8" fill={dark}/><rect x="26" y="13" width="6" height="14" rx="3" fill="#fff"/><rect x="58" y="13" width="6" height="14" rx="3" fill="#fff"/><text x="38" y="70" textAnchor="middle" fontFamily="var(--font-heading)" fontWeight="700" fontSize="26" fill="#fff">22</text><rect x="20" y="40" width="50" height="8" rx="4" fill={shine}/><g transform="translate(22 26) scale(.75)"><path d="M66 50h22a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-4v7l-8-7H66a6 6 0 0 1-6-6V56a6 6 0 0 1 6-6z" fill="#fff" stroke={light} strokeWidth="2"/><circle cx="71" cy="61" r="2.4" fill={base}/><circle cx="77" cy="61" r="2.4" fill={base}/><circle cx="83" cy="61" r="2.4" fill={base}/></g></>;break;
    case "offer":
      body=<><path d="M30 20h40v18a20 20 0 0 1-40 0z" fill={fill}/><path d="M30 26H18a10 12 0 0 0 14 18M70 26h12a10 12 0 0 1-14 18" fill="none" stroke={base} strokeWidth="5" strokeLinecap="round"/><rect x="45" y="56" width="10" height="12" fill={base}/><rect x="32" y="68" width="36" height="14" rx="5" fill={dark}/><rect x="34" y="23" width="12" height="22" rx="6" fill={shine}/><path d="m50 27 3 6 6.5 1-4.7 4.6 1.1 6.4-5.9-3.1-5.9 3.1 1.1-6.4-4.7-4.6 6.5-1z" fill="#fff"/></>;break;
    default:
      body=<><circle cx="50" cy="50" r="32" fill={fill}/><ellipse cx="44" cy="31" rx="17" ry="8" fill={shine}/><path d="m38 38 24 24m0-24-24 24" stroke="#fff" strokeWidth="7" strokeLinecap="round"/></>;
  }
  return <svg className="ja-glow-object" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id={"g"+uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={light}/><stop offset="1" stopColor={base}/></linearGradient>
      <linearGradient id={"h"+uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".75"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
      <radialGradient id={"s"+uid}><stop offset="0" stopColor={dark} stopOpacity=".35"/><stop offset="1" stopColor={dark} stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="50" cy="90" rx="30" ry="5" fill={`url(#s${uid})`}/>{body}
  </svg>;
}

/** Soft glow status cards. Design B shows weekly change and share %; Design C shows plain counts ("4 of 24 applications"). */
export function ApplicationStatsGlow({items,selected,onSelect,meta="weekly"}:{items:JobApplication[];selected:ApplicationFilter;onSelect:(value:ApplicationFilter)=>void;meta?:"weekly"|"count"}){
  const total=items.length;
  return <div className="ja-glow-stats" data-meta={meta} role="group" aria-label="Filter by application status">
    {summaryStatuses.map(status=>{
      const count=countApplications(items,status);
      const share=status==="all"?(total?100:0):total?Math.round(count/total*100):0;
      const recent=recentCount(items,status);
      return <button key={status} type="button" className="ja-glow-card" data-status={status} aria-pressed={selected===status} onClick={()=>onSelect(status)} data-design-id={`job-stat-${status}`}>
        <span className="ja-glow-top">
          <span className="ja-glow-text"><span className="ja-glow-label">{label(status)}</span><strong className="ja-glow-number">{count}</strong></span>
          <GlowObject status={status} violetInterview={meta==="count"}/>
        </span>
        {meta==="count"?<span className="ja-glow-meta"><span>{status==="all"?"Across all stages":`${count} of ${total} applications`}</span></span>:<span className="ja-glow-meta"><span>{recent?`+${recent} this week`:"No change this week"}</span><span>{share}%</span></span>}
        <span className="ja-glow-bar" aria-hidden="true"><i style={{width:share+"%"}}/></span>
      </button>;
    })}
  </div>;
}
