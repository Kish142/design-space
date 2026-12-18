import type { ReactNode } from "react";
import { BriefcaseBusiness, MapPin, Wallet, Target, Check, Compass, FileText } from "lucide-react";
import { ActionGroup } from "../../../design-system/components/ActionGroup";
import { getCareerGoal, getCareerPreferences } from "../../onboarding/pages/career-preferences/CareerPreferencesPage";

type Preferences = ReturnType<typeof getCareerPreferences>;

function PreferenceChips({label,values}:{label:string;values:string[]}){
 if(!values.length)return null;
 return <div className="mp-pref-field"><span>{label}</span><div className="mp-pref-chips">{values.map(value=><span key={value}>{value}</span>)}</div></div>;
}

function PreferenceGroup({title,icon:Icon,children,empty,tone}:{title:string;icon:typeof Target;children:ReactNode;empty?:string;tone:"violet"|"teal"|"amber"|"rose"}){
 return <section className="mp-pref-group" data-pref-tone={tone}><div className="mp-pref-group-head"><span className="mp-pref-icon"><Icon size={17} aria-hidden="true"/></span><h3>{title}</h3></div>{empty?<p className="mp-pref-empty">{empty}</p>:<div className="mp-pref-body">{children}</div>}</section>;
}

export function CareerPreferencesOverview({preferences:p,compensation,onEdit,refined=false}:{refined?:boolean;preferences:Preferences;compensation:string;onEdit:()=>void}){
 const goal=getCareerGoal(p.goal);
 const GoalIcon=goal?.icon??Compass;
 const hasTarget=Boolean(p.roles.length||p.industries.length||p.levels.length);
 const hasWork=Boolean(p.modes.length||p.locations.length||p.relocation);
 const hasCompensation=Boolean(p.minimum||p.maximum);
 const hasEmployment=Boolean(hasCompensation||p.availability||p.employment.length);
 return <div className="mp-pref-overview" data-design-id="career-preferences-overview">
  <div className="mp-section-head mp-overview-head"><div><h2>{refined&&<Target size={20} aria-hidden="true"/>}Career Preferences</h2><p>Your preferred roles, work style and priorities.</p></div><ActionGroup label="career preferences" onEdit={onEdit}/></div>
  <section className="mp-pref-hero" data-design-tokens="--surface-green-soft --primary-300 --surface-card">
   <span className="mp-pref-hero-icon"><GoalIcon size={25} aria-hidden="true"/></span>
   <div className="mp-pref-hero-copy"><span>Career direction</span><h3>{p.goal||"Define your next career move"}</h3><p>{goal?.description||"Set a goal to guide your next opportunity."}</p></div>
  </section>
  <div className="mp-pref-grid">
   <PreferenceGroup tone="violet" title="Target Opportunities" icon={BriefcaseBusiness} empty={!hasTarget?"No target opportunities added yet.":undefined}>
    <PreferenceChips label="Preferred job titles" values={p.roles}/>
    <PreferenceChips label="Preferred industries" values={p.industries}/>
    <PreferenceChips label="Seniority levels" values={p.levels}/>
   </PreferenceGroup>
   <PreferenceGroup tone="teal" title="Work Preferences" icon={MapPin} empty={!hasWork?"No work preferences added yet.":undefined}>
    <PreferenceChips label="Work modes" values={p.modes}/>
    <PreferenceChips label="Preferred locations" values={p.locations}/>
    {p.relocation&&<div className="mp-pref-field"><span>Open to relocation</span><strong>{p.relocation}</strong></div>}
   </PreferenceGroup>
   <PreferenceGroup tone="amber" title="Employment & Compensation" icon={Wallet} empty={!hasEmployment?"No employment or compensation preferences added yet.":undefined}>
    {(hasCompensation||p.availability)&&<div className="mp-pref-metrics">
     {hasCompensation&&<div className="mp-pref-metric"><span>{p.currency==="INR"&&p.frequency==="Annually"?"Target CTC":"Expected compensation"}</span><strong>{compensation}</strong></div>}
     {p.availability&&<div className="mp-pref-metric"><span>{p.availability.startsWith("Within")?"Notice period":"Availability"}</span><strong>{p.availability.replace("Within ","")}</strong></div>}
    </div>}
    <PreferenceChips label="Employment types" values={p.employment}/>
   </PreferenceGroup>
   <PreferenceGroup tone="rose" title="Career Priorities" icon={Target} empty={!p.priorities.length?"No career priorities added yet.":undefined}>
    <ul className="mp-pref-priorities">{p.priorities.map(priority=><li key={priority}><span><Check size={14} aria-hidden="true"/></span>{priority}</li>)}</ul>
   </PreferenceGroup>
  </div>
  {p.expectations&&<div className="mp-pref-expectations"><h3>{refined&&<FileText size={16} aria-hidden="true"/>}Other career expectations</h3><p>{p.expectations}</p></div>}
 </div>;
}
