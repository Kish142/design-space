import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, FileText, UserRound, BriefcaseBusiness, MapPin, Target } from "lucide-react";
import { AiIcon } from "../../../../design-system/icons/AiIcon";
import { AiConstellation } from "../../../../design-system/illustrations/AiConstellation";
import logo from "../../../../assets/logos/reskit.svg";
import { getPersonalName } from "../personal-information/PersonalInformationPage";
import { getCareerPreferences, getCareerGoal, setCareerPreviewData } from "../career-preferences/CareerPreferencesPage";
import { useTestData } from "../../../../test-data/store";
import { useState } from "react";
import "./completion.css";

const features = [
  {title:"Build a standout resume",description:"Create and tailor resumes for your target roles.",Icon:FileText,tone:"green"},
  {title:"Explore with AI",description:"Get guidance tailored to your career goals.",Icon:AiIcon,tone:"violet"},
  {title:"Keep growing your profile",description:"Manage your experience, skills and achievements.",Icon:UserRound,tone:"blue"},
];

function SuccessMark() {
  return <span className="oc-success" data-design-id="completion-success"><Check size={32} strokeWidth={2.5} aria-hidden="true"/></span>;
}
function Actions({dark=false}:{dark?:boolean}) {
  const [show,setShow]=useState(false);
  return <div className={"oc-actions"+(dark?" oc-actions-dark":"")}>
    <button type="button" className="oc-enter" data-design-id="explore-workspace" onClick={()=>setShow(true)}>Explore my workspace <ArrowRight size={20} aria-hidden="true"/></button>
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
          {features.map(({title,description,Icon,tone},i)=><article className="oc-feature" key={title} data-design-id={"completion-feature-"+i}><span className={"oc-feature-icon oc-"+tone}><Icon size={26} aria-hidden="true"/></span><div><h3>{title}</h3><p>{description}</p></div></article>)}
        </section>
        <Actions/>
      </div>
    </section>
  </main>;
}

export function CompletionDesignC() {
  const [p,setP]=useState(getCareerPreferences);
  useEffect(()=>useTestData.getState().register("onboarding/completion",{
    run:action=>setP(setCareerPreviewData(action)),
    importData:data=>setP(setCareerPreviewData("import",data)),
    exportData:()=>p,
  }),[p]);
  const goal=getCareerGoal(p.goal);
  const hasRoles=p.roles.length>0||p.industries.length>0||p.levels.length>0;
  const hasWork=p.modes.length>0||p.locations.length>0||!!p.relocation;
  const has=!!goal||hasRoles||hasWork||p.priorities.length>0;
  return <main className="oc-screen oc-c" data-design-id="completion-c">
    <img className="oc-logo" src={logo} alt="ResKit"/>
    <div className="oc-c-content">
      <SuccessMark/>
      <p className="oc-kicker">YOU'RE ALL SET</p>
      <h1 data-design-id="completion-title">Welcome to your next chapter.</h1>
      <p className="oc-intro">A career workspace built around your experience and ambitions.</p>
      {has?<section className="oc-snapshot" aria-label="Your career snapshot" data-design-id="completion-career-snapshot">
        {goal&&<div className="oc-goal"><span className="oc-goal-icon"><goal.icon size={30} aria-hidden="true"/></span><div><h2>YOUR CAREER DIRECTION</h2><strong>{goal.name}</strong><p>{goal.description}</p></div></div>}
        {(hasRoles||hasWork)&&<div className="oc-snapshot-grid">
          {hasRoles&&<section><h2><BriefcaseBusiness size={17} aria-hidden="true"/> TARGET OPPORTUNITIES</h2>{p.roles.map(r=><strong key={r}>{r}</strong>)}{p.industries.length>0&&<p>{p.industries.join(" · ")}</p>}{p.levels.length>0&&<p>{p.levels.join(" · ")}</p>}</section>}
          {hasWork&&<section><h2><MapPin size={17} aria-hidden="true"/> PREFERRED WORK STYLE</h2>{p.modes.length>0&&<div className="oc-tags">{p.modes.map(m=><span key={m}>{m}</span>)}</div>}{p.locations.map(l=><p key={l}>{l}</p>)}{p.relocation&&<p>Relocation: {p.relocation}</p>}</section>}
        </div>}
        {p.priorities.length>0&&<section className="oc-priorities"><h2><Target size={17} aria-hidden="true"/> WHAT MATTERS TO YOU</h2><div className="oc-tags">{p.priorities.map(n=><span key={n}>{n}</span>)}</div></section>}
      </section>:<section className="oc-snapshot oc-empty" data-design-id="completion-empty-snapshot"><span className="oc-goal-icon"><AiIcon size={36}/></span><h2>Every career starts somewhere.</h2><p>Your workspace is ready. You can define your career goals and preferences whenever you're ready.</p></section>}
      <Actions dark/>
    </div>
  </main>;
}
