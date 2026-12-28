import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Search, Rocket, ArrowLeftRight, Flag, RefreshCw, Compass, BriefcaseBusiness, MapPin, Monitor, Building2, Repeat, Wallet, Scale, GraduationCap, ShieldCheck, Clock, HeartHandshake, Users, Target, SlidersHorizontal, ChevronDown, Check } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useOnboardingPath } from "../../OnboardingVariant";
import { OnboardingLayout } from "../../layouts/OnboardingLayout";
import { OnboardingStepHeader } from "../../components/OnboardingStepHeader";
import { FormDialog } from "../../../../design-system/components/FormDialog";
import { SelectionCard, Checkbox, SelectField, TextField, TextAreaField } from "../../../../design-system/forms/FormControls";
import { TagInput } from "../../../../design-system/forms/AdvancedFields";
import { useTestData } from "../../../../test-data/store";
import "./career-preferences.css";

const base = "/designs/onboarding/";
const goals = [
  { name:"Find a new job", description:"Discover new opportunities", icon:Search, tone:"info" },
  { name:"Career growth", description:"Advance to the next level", icon:Rocket, tone:"success" },
  { name:"Career switch", description:"Explore a new direction", icon:ArrowLeftRight, tone:"violet" },
  { name:"First job", description:"Start your professional journey", icon:Flag, tone:"warning" },
  { name:"Return to work", description:"Restart after a career break", icon:RefreshCw, tone:"teal" },
  { name:"Explore options", description:"Discover what's possible", icon:Compass, tone:"neutral" },
];
const priorities = [
  {name:"Higher compensation",icon:Wallet,tone:"warning"},
  {name:"Career growth",icon:Rocket,tone:"success"},
  {name:"Work-life balance",icon:Scale,tone:"teal"},
  {name:"Learning opportunities",icon:GraduationCap,tone:"info"},
  {name:"Job stability",icon:ShieldCheck,tone:"neutral"},
  {name:"Flexible working",icon:Clock,tone:"violet"},
  {name:"Meaningful work",icon:HeartHandshake,tone:"error"},
  {name:"Leadership opportunities",icon:Users,tone:"info"},
];
const modes = [{name:"Remote",icon:Monitor},{name:"Hybrid",icon:Repeat},{name:"On-site",icon:Building2}];
const levels = ["Entry level","Mid level","Senior","Lead","Manager","Executive"];
const employment = ["Full-time","Part-time","Contract","Freelance","Internship","Temporary"];
const availability = ["Immediately","Within 30 days","Within 60 days","Within 90 days","Flexible"];
const currencies = ["INR","USD","EUR","GBP","CAD","AUD","SGD","AED","JPY","Other"];
const frequencies = ["Annually","Monthly","Hourly"];
const relocation = ["Yes","No","Open to discussion"];
type Preferences = {
  goal:string; roles:string[]; industries:string[]; levels:string[]; modes:string[];
  locations:string[]; relocation:string; priorities:string[]; employment:string[];
  availability:string; currency:string; frequency:string; minimum:string; maximum:string; expectations:string;
};
const blank = ():Preferences => ({goal:"",roles:[],industries:[],levels:[],modes:[],locations:[],relocation:"",priorities:[],employment:[],availability:"",currency:"",frequency:"",minimum:"",maximum:"",expectations:""});
const sample = ():Preferences => ({...blank(),goal:"Career growth",roles:["Senior Frontend Developer","Software Engineer"],industries:["Technology"],levels:["Senior"],modes:["Remote","Hybrid"],locations:["Bengaluru, India"],relocation:"Open to discussion",priorities:["Career growth","Work-life balance","Learning opportunities"],employment:["Full-time"],availability:"Within 60 days",currency:"INR",frequency:"Annually",minimum:"1800000",maximum:"2400000"});
let draft = blank();
export function getCareerPreferences() { return draft; }
export function getCareerGoal(name:string) { return goals.find(g=>g.name===name); }
export function setCareerPreviewData(action:"populate"|"samples"|"reset"|"import",data?:unknown) { const next=action==="import"?parse(data):action==="reset"?blank():sample(); const error=compensationError(next); if(error)throw new Error(error); draft=next; return draft; }
function parse(value:unknown):Preferences {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected a career preferences object.");
  const source = value as Record<string,unknown>;
  const result = blank();
  const strings = ["goal","relocation","availability","currency","frequency","minimum","maximum","expectations"] as const;
  const arrays = ["roles","industries","levels","modes","locations","priorities","employment"] as const;
  for(const key of strings) { if(source[key]!==undefined) { if(typeof source[key]!=="string") throw new Error("Invalid "+key); result[key]=source[key].trim(); } }
  for(const key of arrays) { const items=source[key]; if(items!==undefined) { if(!Array.isArray(items)||!items.every(v=>typeof v==="string")) throw new Error("Invalid "+key); result[key]=[...new Set(items.map((v:string)=>v.trim()).filter(Boolean))]; } }
  const choices = {goal:goals.map(g=>g.name),relocation,availability,currency:currencies,frequency:frequencies};
  for(const key of Object.keys(choices) as (keyof typeof choices)[]) if(result[key]&&!choices[key].includes(result[key])) throw new Error("Invalid "+key);
  const lists = {levels,modes:modes.map(m=>m.name),priorities:priorities.map(p=>p.name),employment};
  for(const key of Object.keys(lists) as (keyof typeof lists)[]) if(result[key].some(v=>!lists[key].includes(v))) throw new Error("Invalid "+key);
  return result;
}
function compensationError(p:Preferences) {
  if (!p.minimum && !p.maximum) return "";
  if ([p.minimum,p.maximum].some(v=>v!==""&&(!Number.isFinite(Number(v))||Number(v)<0))) return "Enter non-negative salary amounts.";
  if (p.minimum && p.maximum && Number(p.minimum)>Number(p.maximum)) return "Maximum salary must be at least the minimum.";
  if (!p.currency || !p.frequency) return "Select a currency and pay frequency for your salary expectation.";
  return "";
}
function Group({ title, description, icon:Icon, tone, children, id }: {title:string;description:string;icon:typeof Compass;tone:string;children:ReactNode;id:string}) {
  return <section className="cp-card" data-design-id={id}><header className="cp-group-head"><span className={"cp-icon cp-"+tone}><Icon size={20} aria-hidden="true"/></span><div><h2>{title}</h2><p>{description}</p></div></header><div className="cp-fields">{children}</div></section>;
}
function CompassArt({className}:{className?:string}) {
  return <svg className={className} viewBox="0 0 200 150" aria-hidden="true"><circle cx="100" cy="75" r="64" fill="var(--surface-green-soft)"/><circle cx="100" cy="75" r="48" fill="var(--primary-300)" stroke="var(--success-200)"/><circle cx="100" cy="75" r="36" fill="var(--surface-card)" stroke="var(--primary-200)"/>{Array.from({length:8},(_,i)=><path key={i} transform={`translate(100 75) rotate(${i*45})`} d="M0 -32V-27" stroke="var(--primary-200)" strokeWidth="1.5"/>)}<path d="M78 97L91 65L122 53L109 84Z" fill="var(--primary-200)"/><path d="M91 65L122 53L109 84Z" fill="var(--success-100)"/><circle cx="100" cy="75" r="4" fill="var(--surface-card)"/><path d="M34 23V39M26 31H42M160 110V124M153 117H167" stroke="var(--primary-200)" strokeWidth="2" strokeLinecap="round"/></svg>;
}
function Vision({p}:{p:Preferences}) {
  const goal=goals.find(g=>g.name===p.goal);
  const has=!!goal||p.roles.length>0||p.industries.length>0||p.levels.length>0||p.modes.length>0||p.locations.length>0||!!p.relocation||p.priorities.length>0;
  return <aside className="cp-vision" data-design-id="career-vision" data-design-tokens="--primary-100 --success-100 --surface-card">
    <header className="cp-vision-head"><span className="cp-kicker">YOUR CAREER VISION</span><h2>Your next chapter.</h2><p>{has?"A clearer picture of where you want to go next.":"Every career starts with a direction."}</p><small><i/> Live preview</small></header>
    {!has?<div className="cp-vision-empty"><CompassArt/><h3>Shape your career vision</h3><p>Your goals and preferences will appear here as you make your selections.</p></div>:<div className="cp-vision-body">
      {goal&&<section className="cp-vision-goal"><h3>CAREER DIRECTION</h3><div className="cp-goal-row"><span className="cp-icon cp-success"><goal.icon size={22} aria-hidden="true"/></span><div><strong>{goal.name}</strong><p>{goal.description}</p></div></div></section>}
      {(p.roles.length>0||p.industries.length>0||p.levels.length>0)&&<section className="cp-vision-section"><h3>TARGET OPPORTUNITIES</h3>{p.roles.map(r=><strong key={r}>{r}</strong>)}{p.industries.length>0&&<p>{p.industries.join(" · ")}</p>}{p.levels.length>0&&<p>{p.levels.join(" · ")}</p>}</section>}
      {(p.modes.length>0||p.locations.length>0||p.relocation)&&<section className="cp-vision-section"><h3>PREFERRED WORK STYLE</h3>{p.modes.length>0&&<div className="rk-tags">{p.modes.map(m=><span key={m} className="rk-tag">{m}</span>)}</div>}{p.locations.map(l=><div className="cp-preview-line" key={l}><MapPin size={14} aria-hidden="true"/><span>{l}</span></div>)}{p.relocation&&<p>Relocation: {p.relocation}</p>}</section>}
      {p.priorities.length>0&&<section className="cp-vision-section"><h3>WHAT MATTERS TO YOU</h3>{p.priorities.map(n=>{const Icon=priorities.find(x=>x.name===n)?.icon??Check;return <div className="cp-preview-line" key={n}><span className="cp-small-icon"><Icon size={14} aria-hidden="true"/></span><span>{n}</span></div>;})}</section>}
    </div>}
    <footer className="cp-vision-foot">A workspace tailored to your ambitions.</footer>
  </aside>;
}
export function CareerPreferencesPage({embedded=false,dialogMode=false,snapshotOnly=false,registerPreviewData=true,onSaved,onCancel,initialValues,pageKey="onboarding/career-preferences"}:{embedded?:boolean;dialogMode?:boolean;snapshotOnly?:boolean;registerPreviewData?:boolean;onSaved?:()=>void;onCancel?:()=>void;initialValues?:Partial<Preferences>;pageKey?:string}={}) {
  const [p,setP]=useState<Preferences>(()=>({...draft,...initialValues}));
  const [advanced,setAdvanced]=useState(dialogMode);
  const [attempted,setAttempted]=useState(false);
  const navigate=useNavigate();
  const pagePath=useOnboardingPath();
  const update=<K extends keyof Preferences,>(key:K,value:Preferences[K])=>setP(old=>({...old,[key]:value}));
  const toggle=(key:"levels"|"modes"|"priorities"|"employment",value:string)=>setP(old=>({...old,[key]:old[key].includes(value)?old[key].filter(v=>v!==value):[...old[key],value]}));
  useEffect(()=>{if(!dialogMode)draft=p;},[p,dialogMode]);
  useEffect(()=>{if(!registerPreviewData)return;return useTestData.getState().register(pageKey,{
    run:action=>{setP(action==="reset"?blank():sample());setAttempted(false);setAdvanced(action!=="reset");},
    importData:data=>{setP(parse(data));setAttempted(false);setAdvanced(true);},
    exportData:()=>p,
  });},[p,pageKey,registerPreviewData]);
  const error=attempted?compensationError(p):"";
  const select=(key:"availability"|"currency"|"frequency"|"relocation",label:string,options:string[])=> <SelectField label={label} optional value={p[key]} onChange={e=>update(key,e.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map(v=><option key={v}>{v}</option>)}</SelectField>;
  const save=()=>{setAttempted(true);if(compensationError(p)){setAdvanced(true);return;}draft=snapshotOnly?{...draft,minimum:p.minimum,maximum:p.maximum,currency:p.currency,frequency:p.frequency,availability:p.availability,modes:p.modes,locations:p.locations}:p;if(embedded||dialogMode){onSaved?.();return;}navigate(pagePath(base+"completion"));};
  const workModesField=<fieldset className="rk-field"><legend>Preferred work modes (Optional)</legend><div className="cp-modes">{modes.map(m=><label key={m.name} className="cp-mode"><input type="checkbox" checked={p.modes.includes(m.name)} onChange={()=>toggle("modes",m.name)}/><m.icon size={23} aria-hidden="true"/><strong>{m.name}</strong></label>)}</div></fieldset>;
  const locationsField=<TagInput label="Preferred locations" optional values={p.locations} onChange={v=>update("locations",v)} placeholder="Add a city or country"/>;
  const salaryFields=<div className="cp-salary"><h3>Expected compensation (Optional)</h3><div className="cp-pair">{select("currency","Currency",currencies)}{select("frequency","Pay frequency",frequencies)}<TextField label="Minimum salary" optional type="number" min="0" value={p.minimum} onChange={e=>update("minimum",e.target.value)}/><TextField label="Maximum salary" optional type="number" min="0" value={p.maximum} onChange={e=>update("maximum",e.target.value)}/></div>{error&&<p className="cp-error" role="alert">{error}</p>}</div>;
  const snapshotFields=<div className="cp-snapshot-fields">
    {salaryFields}
    {select("availability","Notice period",availability)}
    {workModesField}
    {locationsField}
  </div>;
  const fields=<>
      <section className="cp-card" data-design-id="career-direction"><div className="cp-direction-head"><div><h2>Career Direction</h2><p>What would you like to achieve next?</p></div><small>Optional</small></div>
              <fieldset className="cp-goals" aria-label="Career direction">{goals.map(g=><SelectionCard key={g.name} className="cp-goal" name="career-direction" value={g.name} checked={p.goal===g.name} onChange={()=>update("goal",g.name)}><span className={"cp-icon cp-"+g.tone}><g.icon size={22} aria-hidden="true"/></span><span className="cp-choice-copy"><strong>{g.name}</strong><small>{g.description}</small></span></SelectionCard>)}</fieldset>
              {p.goal&&<button type="button" className="rk-inline-button cp-clear" onClick={()=>update("goal","")}>Clear selection</button>}
            </section>
            <Group title="Target Opportunities" description="Define the roles you would like to pursue." icon={BriefcaseBusiness} tone="info" id="target-opportunities">
              <TagInput label="Preferred job titles" optional values={p.roles} onChange={v=>update("roles",v)} placeholder="Add a job title"/>
              <TagInput label="Preferred industries" optional values={p.industries} onChange={v=>update("industries",v)} placeholder="Add an industry"/>
              <fieldset className="rk-field"><legend>Preferred seniority levels (Optional)</legend><div className="cp-levels">{levels.map(n=><label key={n} className="cp-level"><input type="checkbox" checked={p.levels.includes(n)} onChange={()=>toggle("levels",n)}/><span>{n}</span></label>)}</div></fieldset>
            </Group>
            <Group title="Work Preferences" description="Choose where and how you want to work." icon={MapPin} tone="teal" id="work-preferences">
              {workModesField}
              {locationsField}
              {select("relocation","Open to relocation",relocation)}
            </Group>
            <Group title="Career Priorities" description="What matters most in your next opportunity?" icon={Target} tone="success" id="career-priorities">
              <fieldset className="cp-priorities" aria-label="Career priorities">{priorities.map(n=><label key={n.name} className="cp-priority"><span className={"cp-icon cp-"+n.tone}><n.icon size={18} aria-hidden="true"/></span><strong>{n.name}</strong><input type="checkbox" checked={p.priorities.includes(n.name)} onChange={()=>toggle("priorities",n.name)}/></label>)}</fieldset>
              <small className="cp-count">{p.priorities.length} priorities selected</small>
            </Group>
            <section className="cp-card" data-design-id="additional-preferences"><button type="button" className="cp-advanced-trigger" aria-expanded={advanced} aria-controls="cp-advanced" onClick={()=>setAdvanced(v=>!v)}><span className="cp-icon cp-violet"><SlidersHorizontal size={20}/></span><span><strong>Additional Preferences</strong><small>Employment type, compensation and availability.</small></span><ChevronDown size={18} className={advanced?"cp-rotated":""}/></button>
              <div id="cp-advanced" hidden={!advanced} className="cp-fields">
                <fieldset className="rk-field"><legend>Preferred employment types (Optional)</legend><div className="cp-employment">{employment.map(n=><Checkbox key={n} checked={p.employment.includes(n)} onChange={()=>toggle("employment",n)}>{n}</Checkbox>)}</div></fieldset>
                {select("availability","Availability",availability)}
                {salaryFields}
                <TextAreaField label="Other career expectations" help="Mention any additional priorities, such as learning opportunities or preferred team culture." optional rows={3} value={p.expectations} onChange={e=>update("expectations",e.target.value)} placeholder="Anything else you would like us to know?"/>
              </div>
            </section>
  </>;
  if(dialogMode)return <FormDialog title={snapshotOnly?"Edit Career Snapshot":"Edit Career Preferences"} description={snapshotOnly?"Update your compensation, availability and work preferences.":"Update your preferred roles, work style and priorities."} submitLabel="Save changes" onSubmit={save} onCancel={()=>{if(window.confirm("Discard changes to your career preferences?"))onCancel?.();}}><div className="cp-form cp-dialog-fields">{snapshotOnly?snapshotFields:fields}</div></FormDialog>;
  const content=<form className={embedded?"cp-page cp-embedded":"cp-page"} onSubmit={e=>{e.preventDefault();save();}}>
      <div className="cp-scroll">
        {!embedded&&<OnboardingStepHeader step={4} title="Shape your next career move." description="Tell us about your ambitions and what matters most in your next opportunity." finalStep/>}
        <div className="cp-columns">
          <div className="cp-form">
            {fields}
          </div>
          {!embedded&&<div className="cp-sticky"><Vision p={p}/></div>}
        </div>
      </div>
      {embedded?<div className="mp-inline-actions"><button className="ob-form-next" type="submit">Save preferences</button></div>:<footer className="ob-form-footer cp-footer" data-design-id="onboarding-footer"><Link className="ob-form-back" to={pagePath(base+"professional-background")}><ArrowLeft size={16}/> Back</Link><button type="submit" className="ob-form-next" data-design-id="complete-setup">Complete setup <ArrowRight size={16}/></button></footer>}
    </form>;
  return embedded?content:<OnboardingLayout active={4} completed={3}>{content}</OnboardingLayout>;
}
