import type { CSSProperties, ReactNode } from "react";
import { CaseSensitive, Check, LayoutTemplate, ListChecks, Minus, Plus, RotateCcw } from "lucide-react";
import { getLayoutPreset, layoutPresets, resetResumeSettings } from "../resume-settings";
import type { ResumeSettings } from "../resume.types";
import "./resume-settings-panel.css";

type Props={settings:ResumeSettings;onChange:(patch:Partial<ResumeSettings>)=>void};

function SettingsCard({title,description,icon,tone,children}:{title:string;description:string;icon:ReactNode;tone:"sage"|"mineral"|"graphite";children:ReactNode}){
 return <section className="rss-card" data-tone={tone}>
   <header className="rss-card-header"><span className="rss-card-icon">{icon}</span><div><h3>{title}</h3><p>{description}</p></div></header>
   <div className="rss-card-body">{children}</div>
 </section>;
}

function MiniPage({margin,spacing,accent="#527F6B"}:{margin:number;spacing:number;accent?:string}){
 return <span aria-hidden="true" className="rss-mini-page" style={{"--mini-margin":`${Math.round(margin/10)}px`,"--mini-gap":`${Math.round(spacing/5)}px`,"--mini-accent":accent} as CSSProperties}>
   <span className="rss-mini-inner"><i className="rss-mini-name"/><i/><i className="rss-mini-short"/><i className="rss-mini-heading"/><i/><i className="rss-mini-short"/></span>
 </span>;
}

function Stepper({label,value,min,max,onChange}:{label:string;value:number;min:number;max:number;onChange:(n:number)=>void}){
 return <div className="rss-stepper-field"><span>{label}</span>
   <div className="rss-stepper" role="group" aria-label={label}>
     <button type="button" title={`Decrease ${label.toLowerCase()}`} aria-label={`Decrease ${label.toLowerCase()}`} disabled={value<=min} onClick={()=>onChange(Math.max(min,value-.5))}><Minus size={14}/></button>
     <output aria-live="polite">{value} <small>pt</small></output>
     <button type="button" title={`Increase ${label.toLowerCase()}`} aria-label={`Increase ${label.toLowerCase()}`} disabled={value>=max} onClick={()=>onChange(Math.min(max,value+.5))}><Plus size={14}/></button>
   </div>
 </div>;
}

function RangeSetting({label,value,min,max,step,suffix,low,high,onChange}:{label:string;value:number;min:number;max:number;step:number;suffix?:string;low:string;high:string;onChange:(n:number)=>void}){
 const percent=Math.min(100,Math.max(0,(value-min)/(max-min)*100));
 return <label className="rss-range">
   <span className="rss-range-label">{label}<span className="rss-range-value">{step<1?value.toFixed(2):value}{suffix}</span></span>
   <input type="range" aria-label={label} min={min} max={max} step={step} value={value} style={{"--rss-fill":`${percent}%`} as CSSProperties} onChange={e=>onChange(Number(e.target.value))}/>
   <span className="rss-range-ends"><span>{low}</span><span>{high}</span></span>
 </label>;
}

const fonts=["Arial","Georgia","Times New Roman","Verdana","Calibri","Lato"];
const dateOptions=[{id:"short",label:"Sep 2024"},{id:"long",label:"September 2024"},{id:"numeric",label:"09/2024"}] as const;
const bulletOptions=[{id:"disc",label:"Filled circle",mark:"•"},{id:"dash",label:"Dash",mark:"–"},{id:"square",label:"Square",mark:"▪"}] as const;
const accents=[{color:"#044635",name:"Forest green"},{color:"#365E70",name:"Mineral blue"},{color:"#293342",name:"Graphite"},{color:"#725C43",name:"Warm brown"}];

export function ResumeSettingsPanel({settings,onChange}:Props){
 const preset=getLayoutPreset(settings);
 const reset=resetResumeSettings(settings);
 const isDefault=Object.keys(reset).every(key=>reset[key as keyof ResumeSettings]===settings[key as keyof ResumeSettings]);
 return <div className="rss-panel" data-design-id="resume-settings-refined">
   <header className="rss-panel-heading"><div><h2>Resume settings</h2><p>Customize the appearance of your resume.</p></div><button className="rss-reset" type="button" disabled={isDefault} onClick={()=>onChange(reset)}><RotateCcw size={14}/> Reset</button></header>
   <section className="rss-density"><h3>Layout density</h3><div className="rss-presets" role="group" aria-label="Layout density">
     {layoutPresets.map(p=><button type="button" className="rss-preset" key={p.id} aria-pressed={preset===p.id} onClick={()=>onChange({lineHeight:p.lineHeight,sectionSpacing:p.sectionSpacing,margin:p.margin})}><MiniPage margin={p.margin} spacing={p.sectionSpacing}/><span>{p.label}</span>{preset===p.id&&<Check className="rss-preset-check" size={12}/>}</button>)}
   </div></section>
   <SettingsCard title="Typography" description="Font and text readability" tone="sage" icon={<CaseSensitive size={20}/>}>
     <label className="rs-select-label">Font family<select aria-label="Font family" value={settings.font} onChange={e=>onChange({font:e.target.value})}>{[...new Set([...fonts,settings.font])].map(f=><option key={f} value={f}>{f}</option>)}</select></label>
     <div className="rss-size-grid">
       <Stepper label="Body size" value={settings.fontSize} min={9} max={13} onChange={fontSize=>onChange({fontSize})}/>
       <Stepper label="Heading size" value={settings.headingSize} min={10} max={17} onChange={headingSize=>onChange({headingSize})}/>
     </div>
     <RangeSetting label="Line height" value={settings.lineHeight} min={1} max={1.8} step={.05} low="Compact" high="Relaxed" onChange={lineHeight=>onChange({lineHeight})}/>
     <div className="rss-type-preview" style={{fontFamily:settings.font,lineHeight:settings.lineHeight}}>
       <span className="rss-sample-label">Typography sample · {settings.font}</span>
       <strong className="rss-sample-heading" style={{color:settings.accent,fontSize:`${settings.headingSize}pt`}}>Work Experience</strong>
       <span className="rss-sample-role" style={{fontSize:`${settings.fontSize}pt`}}>Senior Frontend Developer</span>
       <p style={{fontSize:`${settings.fontSize}pt`}}>Developed scalable web applications and improved product performance.</p>
     </div>
   </SettingsCard>
   <SettingsCard title="Layout & spacing" description="Document structure and whitespace" tone="mineral" icon={<LayoutTemplate size={19}/>}>
     <RangeSetting label="Section spacing" value={settings.sectionSpacing} min={6} max={28} step={1} suffix=" px" low="Tight" high="Wide" onChange={sectionSpacing=>onChange({sectionSpacing})}/>
     <RangeSetting label="Page margins" value={settings.margin} min={24} max={68} step={2} suffix=" px" low="Narrow" high="Wide" onChange={margin=>onChange({margin})}/>
     <div className="rss-layout-preview"><MiniPage margin={settings.margin} spacing={settings.sectionSpacing} accent={settings.accent}/><div><h4>Page layout</h4><dl><div><dt>Section gap</dt><dd>{settings.sectionSpacing} px</dd></div><div><dt>Outer margins</dt><dd>{settings.margin} px</dd></div></dl></div></div>
   </SettingsCard>
   <SettingsCard title="Formatting" description="Dates, bullets and accent color" tone="graphite" icon={<ListChecks size={19}/>}>
     <div className="rss-option-field"><span>Date format</span><div className="rss-options" role="group" aria-label="Date format">{dateOptions.map(option=><button type="button" key={option.id} aria-pressed={settings.dateFormat===option.id} onClick={()=>onChange({dateFormat:option.id})}>{option.label}</button>)}</div></div>
     <div className="rss-option-field"><span>Bullet style</span><div className="rss-options" role="group" aria-label="Bullet style">{bulletOptions.map(option=><button className="rss-bullet-choice" type="button" key={option.id} aria-pressed={settings.bullet===option.id} onClick={()=>onChange({bullet:option.id})}><span className="rss-bullet-sample" aria-hidden="true">{option.mark}<i/></span><span>{option.label}</span></button>)}</div></div>
     <div className="rss-accent-field"><span>Accent color</span><div className="rss-accent-row" role="group" aria-label="Accent color">{accents.map(option=><button type="button" key={option.color} title={option.name} aria-label={option.name} aria-pressed={settings.accent===option.color} style={{background:option.color}} onClick={()=>onChange({accent:option.color})}>{settings.accent===option.color&&<Check size={15}/>}</button>)}<output>{settings.accent.toUpperCase()}</output></div></div>
   </SettingsCard>
 </div>;
}
