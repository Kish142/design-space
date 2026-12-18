import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, FileText, UserRound, BriefcaseBusiness, MapPin, Layers, GraduationCap, Award } from "lucide-react";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { AiConstellation } from "../../../../design-system/illustrations/AiConstellation";
import logo from "../../../../assets/logos/reskit.svg";
import { getPersonalName } from "../personal-information/PersonalInformationPage";
import { getCareerPreferences, getCareerGoal, setCareerPreviewData } from "../career-preferences/CareerPreferencesPage";
import { useTestData } from "../../../../test-data/store";
import { useState } from "react";
import { getSavedExperienceCount } from "../professional-background/ProfessionalBackgroundPage";
import { getSavedSkillCount } from "../professional-background/skills/SkillsSection";
import { getSavedEducationCount } from "../professional-background/education/EducationSection";
import { getSavedAdditionalCount } from "../professional-background/additional/AdditionalSection";
import "./completion.css";

const features = [
  {title:"Build a standout resume",description:"Create and tailor resumes for your target roles.",Icon:FileText,tone:"green"},
  {title:"Explore with AI",description:"Get guidance tailored to your career goals.",Icon:AiIcon,tone:"violet"},
  {title:"Keep growing your profile",description:"Manage your experience, skills and achievements.",Icon:UserRound,tone:"blue"},
];

function SuccessMark() {
  return <span className="oc-success" data-design-id="completion-success"><Check size={29} strokeWidth={2.5} aria-hidden="true"/></span>;
}
function Actions({dark=false}:{dark?:boolean}) {
  const [show,setShow]=useState(false);
  return <div className={"oc-actions"+(dark?" oc-actions-dark":"")}>
    <button type="button" className="oc-enter" data-design-id="explore-workspace" onClick={()=>setShow(true)}>Explore my workspace <ArrowRight size={18} aria-hidden="true"/></button>
    {show&&<p className="oc-destination-note" role="status">Dashboard design is not available in this prototype yet.</p>}
    <Link className="oc-review" to="/designs/onboarding/career-preferences">Review preferences</Link>
  </div>;
}
export function CompletionDesignB() {
  const name=getPersonalName().trim().split(/\s+/)[0];
  return <main className="oc-screen oc-b" data-design-id="completion-b">
    <section className="oc-brand" data-design-id="completion-brand-panel">
      <img className="oc-logo" src={logo} alt="ResKit"/>
      <div className="oc-brand-center">
        <div className="oc-orbit-art" aria-hidden="true"><span/><span/><span/><AiConstellation className="oc-constellation"/></div>
        <h2>Your career.<br/><em>One workspace.</em></h2>
        <p>A space built for every stage of your journey.</p>
      </div>
    </section>
    <section className="oc-b-main">
      <div className="oc-b-content">
        <SuccessMark/>
        <p className="oc-kicker">ONBOARDING COMPLETE</p>
        <h1 data-design-id="completion-title">{name?"Welcome to ResKit, "+name+".":"Welcome to ResKit."}</h1>
        <p className="oc-intro">You're all set to take the next step in your career.</p>
        <section className="oc-features" aria-label="Make your next move">
          <h2>Make your next move</h2>
          {features.map(({title,description,Icon,tone},i)=><article className="oc-feature" key={title} data-design-id={"completion-feature-"+i}><span className={"oc-feature-icon oc-"+tone}><Icon size={23} aria-hidden="true"/></span><div><h3>{title}</h3><p>{description}</p></div></article>)}
        </section>
        <Actions/>
      </div>
    </section>
  </main>;
}

function CompletionSpark({className}:{className:string}) {
  return <svg className={className} width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13.5 7 17 10.5 24 12C17 13.5 13.5 17 12 24C10.5 17 7 13.5 0 12C7 10.5 10.5 7 12 0Z" fill="currentColor"/></svg>;
}

function formatTargetCompensation(p:ReturnType<typeof getCareerPreferences>) {
  const min=p.minimum.trim()===""?null:Number(p.minimum);
  const max=p.maximum.trim()===""?null:Number(p.maximum);
  if ((min===null&&max===null)||!p.currency||!p.frequency||[min,max].some(v=>v!==null&&(!Number.isFinite(v)||v<0))||(min!==null&&max!==null&&min>max)) return null;
  const fullFormat=(value:number)=>p.currency==="Other"?new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(value):new Intl.NumberFormat(p.currency==="INR"?"en-IN":"en-US",{style:"currency",currency:p.currency,currencyDisplay:"narrowSymbol",maximumFractionDigits:2,minimumFractionDigits:0}).format(value);
  const format=(value:number)=>p.currency==="INR"&&value>=100000&&Number.isInteger(value/1000)?`₹${new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(value/100000)}L`:fullFormat(value);
  const amount=min!==null&&max!==null?(min===max?format(min):format(min)+" – "+format(max)):min!==null?"From "+format(min):"Up to "+format(max!);
  return {amount,fullAmount:min!==null&&max!==null?(min===max?fullFormat(min):fullFormat(min)+" – "+fullFormat(max)):min!==null?"From "+fullFormat(min):"Up to "+fullFormat(max!),frequency:({Annually:"per year",Monthly:"per month",Hourly:"per hour"} as Record<string,string>)[p.frequency]??p.frequency,currency:p.currency==="Other"?"Currency not specified":p.currency};
}

export function CompletionDesignC() {
  const [p,setP]=useState(getCareerPreferences);
  useEffect(()=>useTestData.getState().register("onboarding/completion",{
    run:action=>setP(setCareerPreviewData(action)),
    importData:data=>setP(setCareerPreviewData("import",data)),
    exportData:()=>p,
  }),[p]);
  const [showDestination,setShowDestination]=useState(false);
  const name=getPersonalName().trim().split(/\s+/)[0];
  const metrics=[
    {label:"Work experiences",count:getSavedExperienceCount(),Icon:BriefcaseBusiness,tone:"blue"},
    {label:"Professional skills",count:getSavedSkillCount(),Icon:Layers,tone:"violet"},
    {label:"Education records",count:getSavedEducationCount(),Icon:GraduationCap,tone:"teal"},
    {label:"Additional entries",count:getSavedAdditionalCount(),Icon:Award,tone:"amber"},
  ].filter(m=>m.count>0);
  const goal=getCareerGoal(p.goal);
  
  const hasRoles=p.roles.length>0||p.industries.length>0;
  const hasWork=p.modes.length>0||p.locations.length>0||!!p.relocation;
  const hasPriorities=p.priorities.length>0;
  const compensation=formatTargetCompensation(p);
  const hasGoal=!!goal||p.levels.length>0||!!compensation;
  const hasAmbitions=hasGoal||hasRoles||hasWork||hasPriorities||!!compensation;
  return <main className="oc-screen oc-c" data-design-id="completion-c" data-design-tokens="--primary-100 --primary">
    <img className="oc-logo" src={logo} alt="ResKit"/>
    <div className="oc-c-content">
      <div className="oc-celebration" aria-hidden="true"><CompletionSpark className="oc-spark oc-spark-left"/><SuccessMark/><CompletionSpark className="oc-spark oc-spark-right"/></div>
      <p className="oc-kicker">ONBOARDING COMPLETE</p>
      <h1 data-design-id="completion-title">{name?name+", your next chapter starts here.":"Your next chapter starts here."}</h1>
      <p className="oc-intro">Your experience, ambitions and preferences. All in one workspace.</p>
      {(metrics.length>0||hasAmbitions)&&<section className="oc-snapshot" aria-label="Your career snapshot" data-design-id="completion-career-snapshot">
        <header className="oc-snapshot-heading"><h2>Your career snapshot</h2><p>A glimpse of the profile you've created.</p></header>
        {metrics.length>0&&<section className="oc-foundation" data-design-id="completion-foundation">
          <h3 className="oc-section-label">YOUR FOUNDATION</h3>
          <div className="oc-metrics">{metrics.map(({label,count,Icon,tone})=><article className="oc-metric" key={label} data-design-id={"completion-metric-"+tone}><span className={"oc-metric-icon oc-"+tone}><Icon size={23} strokeWidth={1.8} aria-hidden="true"/></span><div><strong>{count}</strong><p>{label}</p></div></article>)}</div>
        </section>}
        {hasAmbitions&&<section className="oc-ambitions" data-design-id="completion-ambitions">
          <h3 className="oc-section-label">YOUR AMBITIONS</h3>
          <div className="oc-ambition-grid">
            {hasGoal&&<section className="oc-goal" data-design-id="completion-career-direction">
              {goal&&<><div className="oc-goal-heading"><span className="oc-goal-icon"><goal.icon size={25} strokeWidth={1.8} aria-hidden="true"/></span><div><h4>CAREER DIRECTION</h4><strong>{goal.name}</strong></div></div><p>{goal.description}</p></>}
              {(p.levels.length>0||compensation)&&<div className="oc-goal-meta">
                {p.levels.length>0&&<div className="oc-seniority"><h4>TARGET SENIORITY</h4><div className="oc-tags">{p.levels.map(level=><span key={level}>{level}</span>)}</div></div>}
                {compensation&&<section className="oc-goal-ctc" data-design-id="completion-target-ctc"><h4>{p.frequency==="Annually"?"TARGET CTC":"EXPECTED COMPENSATION"}</h4><strong title={compensation.fullAmount+" "+compensation.currency}>{compensation.amount}</strong><span>{compensation.frequency} · {compensation.currency}</span></section>}
              </div>}
            </section>}
            {(hasRoles||hasWork||hasPriorities)&&<div className="oc-ambition-detail">
              {hasRoles&&<section className="oc-target"><h4>TARGET OPPORTUNITIES</h4>{p.roles.length>0&&<strong>{p.roles[0]}</strong>}{(p.roles.length>1||p.industries.length>0)&&<p>{[...p.roles.slice(1),...p.industries].join(" · ")}</p>}</section>}
              {(hasWork||hasPriorities)&&<div className="oc-detail-grid">
                {hasWork&&<section className="oc-work"><h4>WORK PREFERENCES</h4>{p.modes.length>0&&<div className="oc-tags">{p.modes.map(m=><span key={m}>{m}</span>)}</div>}{p.locations.length>0&&<p className="oc-location"><MapPin size={15} aria-hidden="true"/><span>{p.locations.join(" · ")}</span></p>}{p.relocation&&<p>Relocation: {p.relocation}</p>}</section>}
                {hasPriorities&&<section className="oc-priority-list"><h4>CAREER PRIORITIES</h4><ul>{p.priorities.map(priority=><li key={priority}><span><Check size={11} strokeWidth={2.5} aria-hidden="true"/></span>{priority}</li>)}</ul></section>}
              </div>}
            </div>}
          </div>
        </section>}
      </section>}
      <div className="oc-actions oc-actions-dark">
        <button type="button" className="oc-enter" data-design-id="explore-workspace" onClick={()=>setShowDestination(true)}>Explore my workspace <ArrowRight size={18} aria-hidden="true"/></button>
        {showDestination&&<p className="oc-destination-note" role="status">Dashboard design is not available in this prototype yet.</p>}
        <p className="oc-closing">Your career profile is ready to grow with you.</p>
      </div>
    </div>
  </main>;
}
