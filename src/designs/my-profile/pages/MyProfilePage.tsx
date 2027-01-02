import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Award, BriefcaseBusiness, Camera, ChevronRight, FolderKanban, GraduationCap, History, LayoutGrid, Link2, Mail, MapPin, Phone, Plus, Target, Layers, Gauge, ContactRound, Library, FileText, UserRound, IndianRupee, Clock3, Wallet } from "lucide-react";
import { ApplicationLayout } from "../../application-layout/layouts/ApplicationLayout";
import { ActionGroup } from "../../../design-system/components/ActionGroup";
import { NumberAvatar } from "../../../design-system/components/NumberAvatar";
import { FormDialog } from "../../../design-system/components/FormDialog";
import { ConfirmDialog } from "../../../design-system/components/ConfirmDialog";
import { EmptyState } from "../../../design-system/components/EmptyState";
import { TextField, TextAreaField } from "../../../design-system/forms/FormControls";
import { ProfessionalBackgroundPage, getSavedExperienceCount } from "../../onboarding/pages/professional-background/ProfessionalBackgroundPage";
import { EducationSection, getSavedEducationCount } from "../../onboarding/pages/professional-background/education/EducationSection";
import { SkillsSection, getSavedSkillCount } from "../../onboarding/pages/professional-background/skills/SkillsSection";
import { AdditionalSection, getSavedAdditionalCount } from "../../onboarding/pages/professional-background/additional/AdditionalSection";
import { CareerPreferencesPage, getCareerPreferences, setCareerPreviewData } from "../../onboarding/pages/career-preferences/CareerPreferencesPage";
import "../../onboarding/pages/personal-information/personal-information.css";
import { useTestData } from "../../../test-data/store";
import { CareerPreferencesOverview } from "../components/CareerPreferencesOverview";
import { SkillHub, ProjectSkillPanel } from "../../skill-workflow/SkillWorkflow";
import "./my-profile.css";
import "./my-profile-variant-b.css";
import "./my-profile-snapshot-pass.css";
import "./my-profile-snapshot-band.css";
import "./my-profile-snapshot-metrics.css";
import "./my-profile-identity-forest.css";

const pageKey="my-profile/overview";
const samplePreferences={availability:"Within 60 days",currency:"INR",frequency:"Annually",minimum:"2400000",maximum:"2800000",modes:["On-site","Hybrid"],locations:["Bengaluru","Chennai","Hyderabad","Pune","Mumbai"]};
const samplePreferencesTestData:ReturnType<typeof getCareerPreferences>={
 goal:"Career growth",roles:["Senior Frontend Developer","Frontend Engineer"],industries:["FinTech","SaaS","Technology"],levels:["Senior","Lead"],modes:["Hybrid","On-site"],locations:["Bengaluru","Chennai","Hyderabad","Pune"],relocation:"Open to discussion",priorities:["Career growth","Higher compensation","Work-life balance","Learning opportunities"],employment:["Full-time"],availability:"Within 60 days",currency:"INR",frequency:"Annually",minimum:"2400000",maximum:"2800000",expectations:"Looking for a product-based organization with meaningful ownership, opportunities to lead frontend initiatives, and a strong engineering culture."
};
let preferencesTouched=false;
const initialProfile={name:"Alex Morgan",location:"Bengaluru, Karnataka, India",email:"alex@example.com",phone:"+91 90000 00000"};
const initialRoles=[{id:"frontend",name:"Frontend Developer"},{id:"design",name:"UI/UX Designer"}];
type Role=typeof initialRoles[number];
type Presence={id:string;name:string;url:string};
type Profile=typeof initialProfile;
const navigation=[
 {id:"overview",label:"Professional Overview",Icon:LayoutGrid},
 {id:"experience",label:"Work Experience",Icon:BriefcaseBusiness},
 {id:"education",label:"Education",Icon:GraduationCap},
 {id:"skills",label:"Skills",Icon:Layers},
 {id:"projects",label:"Projects",Icon:FolderKanban},
 {id:"certifications",label:"Certifications",Icon:Award},
 {id:"links",label:"Links & Presence",Icon:Link2},
 {id:"preferences",label:"Career Preferences",Icon:Target},
] as const;
type Section=typeof navigation[number]["id"];
function hasPreferences(p:ReturnType<typeof getCareerPreferences>){return Object.values(p).some(value=>value.length>0);}
function salary(p:ReturnType<typeof getCareerPreferences>|typeof samplePreferences) {
  const unit=p.currency==="INR"&&p.frequency==="Annually"?" LPA":p.frequency?" / "+p.frequency.toLowerCase():"";
  const format=(v:string)=>{const n=Number(v);return p.currency==="INR"&&p.frequency==="Annually"?String(Number((n/100000).toFixed(2))):n.toLocaleString("en-IN");};
  if(!p.minimum&&!p.maximum)return "Not set";
  const range=p.minimum&&p.maximum?(p.minimum===p.maximum?format(p.minimum):format(p.minimum)+"–"+format(p.maximum)):p.minimum?"From "+format(p.minimum):"Up to "+format(p.maximum);
  return (p.currency==="INR"?"₹":p.currency?p.currency+" ":"")+range+unit;
}
function Snapshot({onEdit,preferences,refined=false}:{onEdit:()=>void;refined?:boolean;preferences:ReturnType<typeof getCareerPreferences>|typeof samplePreferences}){
 const locations=preferences.locations;
 return <section className="mp-panel mp-snapshot" data-design-id="career-snapshot">
  <div className="mp-section-head"><div><h2>{refined&&<Gauge size={20} aria-hidden="true"/>}Career Snapshot</h2><p>Job preferences at a glance.</p></div><ActionGroup label="career preferences" onEdit={onEdit}/></div>
  <div className="mp-snapshot-grid">
    <div className="mp-metric mp-violet" data-design-id="snapshot-compensation" data-design-tokens="--violet-100 --violet-200 --violet-300"><span>{preferences.currency==="INR"&&preferences.frequency==="Annually"?"Target CTC":"Expected compensation"}</span><strong>{salary(preferences)}</strong></div>
    <div className="mp-metric mp-teal" data-design-id="snapshot-availability" data-design-tokens="--teal-100 --teal-200 --teal-300"><span>{preferences.availability.startsWith("Within")?"Notice Period":"Availability"}</span><strong>{preferences.availability.replace("Within ","")||"Not set"}</strong></div>
    <div className="mp-metric mp-blue" data-design-id="snapshot-work-mode" data-design-tokens="--secondary --secondary-400 --secondary-300"><span>Work Mode</span><strong>{preferences.modes.join(" / ")||"Not set"}</strong></div>
    <div className="mp-metric mp-ivory" data-design-id="snapshot-locations" data-design-tokens="--text-warm-neutral --border-warm-ivory --surface-warm-ivory"><span>Preferred Locations</span><div className="mp-location-value"><strong title={locations.join(", ")}>{locations.slice(0,2).join(", ")||"Not set"}</strong>{locations.length>2&&<small>+{locations.length-2}</small>}</div></div>
  </div>
 </section>;
}
function SnapshotMetricCards({onEdit,preferences}:{onEdit:()=>void;preferences:ReturnType<typeof getCareerPreferences>|typeof samplePreferences}){
 const locations=preferences.locations;
 return <section className="mp-panel mp-snapshot mp-snapshot-metric-cards" data-design-id="career-snapshot" data-design-name="Career Snapshot · Refined metric cards">
  <div className="mp-section-head"><div><h2>Career Snapshot</h2><p>Your current career preferences.</p></div><ActionGroup label="career preferences" onEdit={onEdit}/></div>
  <div className="mp-refined-metric-grid">
   <div className="mp-refined-metric" data-tone="lavender" data-design-id="snapshot-compensation">
    <span className="mp-refined-metric-icon">{preferences.currency==="INR"?<IndianRupee size={21} aria-hidden="true"/>:<Wallet size={21} aria-hidden="true"/>}</span>
    <div className="mp-refined-metric-copy"><span>{preferences.currency==="INR"&&preferences.frequency==="Annually"?"Target CTC":"Expected compensation"}</span><strong>{salary(preferences)}</strong></div>
   </div>
   <div className="mp-refined-metric" data-tone="jade" data-design-id="snapshot-availability">
    <span className="mp-refined-metric-icon"><Clock3 size={21} aria-hidden="true"/></span>
    <div className="mp-refined-metric-copy"><span>{preferences.availability.startsWith("Within")?"Notice Period":"Availability"}</span><strong>{preferences.availability.replace("Within ","")||"Not set"}</strong></div>
   </div>
   <div className="mp-refined-metric" data-tone="mineral" data-design-id="snapshot-work-mode">
    <span className="mp-refined-metric-icon"><BriefcaseBusiness size={21} aria-hidden="true"/></span>
    <div className="mp-refined-metric-copy"><span>Work Mode</span><strong>{preferences.modes.join(" / ")||"Not set"}</strong></div>
   </div>
   <div className="mp-refined-metric" data-tone="sand" data-design-id="snapshot-locations">
    <span className="mp-refined-metric-icon"><MapPin size={21} aria-hidden="true"/></span>
    <div className="mp-refined-metric-copy"><span>Preferred Locations</span><div className="mp-refined-location-value" title={locations.join(", ")}><strong>{locations.slice(0,2).join(", ")||"Not set"}</strong>{locations.length>2&&<small aria-label={locations.slice(2).join(", ")}>+{locations.length-2}</small>}</div></div>
   </div>
  </div>
 </section>;
}

function SnapshotPass({onEdit,preferences}:{onEdit:()=>void;preferences:ReturnType<typeof getCareerPreferences>|typeof samplePreferences}){
 const locations=preferences.locations;
 const annualInr=preferences.currency==="INR"&&preferences.frequency==="Annually";
 const pay=salary(preferences);
 const unit=annualInr&&pay.endsWith(" LPA")?"LPA":"";
 return <section className="mp-panel mp-snapshot mp-snapshot-pass" data-design-id="career-snapshot" data-design-name="Career Snapshot · Job pass">
  <div className="mp-section-head"><div><h2><Gauge size={20} aria-hidden="true"/>Career Snapshot</h2><p>Job preferences at a glance.</p></div><ActionGroup label="career preferences" onEdit={onEdit}/></div>
  <div className="mp-pass" data-design-id="snapshot-pass" data-design-tokens="--primary --primary-100 --primary-200 --text-inverse --text-inverse-secondary">
   <div className="mp-pass-top" data-design-id="snapshot-compensation"><span className="mp-pass-kicker"><IndianRupee size={12} aria-hidden="true"/>{annualInr?"Target CTC":"Expected compensation"}</span><strong className="mp-pass-pay">{unit?pay.slice(0,-4):pay}{unit&&<small>{unit}</small>}</strong></div>
   <div className="mp-pass-perf" aria-hidden="true"/>
   <dl className="mp-pass-details">
    <div data-design-id="snapshot-availability"><dt>{preferences.availability.startsWith("Within")?"Notice":"Availability"}</dt><dd>{preferences.availability.replace("Within ","")||"Not set"}</dd></div>
    <div data-design-id="snapshot-work-mode"><dt>Work mode</dt><dd>{preferences.modes.join(" · ")||"Not set"}</dd></div>
    <div data-design-id="snapshot-locations"><dt>Locations</dt><dd title={locations.join(", ")}><span>{locations.slice(0,2).join(", ")||"Not set"}</span>{locations.length>2&&<small>+{locations.length-2}</small>}</dd></div>
   </dl>
  </div>
 </section>;
}
function SnapshotBand({onEdit,preferences,layout,clean=false,tone="forest"}:{onEdit:()=>void;layout:"tiles"|"ticket";clean?:boolean;tone?:"forest"|"mineral";preferences:ReturnType<typeof getCareerPreferences>|typeof samplePreferences}){
 const locations=preferences.locations;
 const annualInr=preferences.currency==="INR"&&preferences.frequency==="Annually";
 const pay=salary(preferences);
 const unit=annualInr&&pay.endsWith(" LPA")?"LPA":"";
 const payLabel=annualInr?"Target CTC":"Expected compensation";
 const availabilityLabel=preferences.availability.startsWith("Within")?(layout==="ticket"?"Notice":"Notice Period"):"Availability";
 const availability=preferences.availability.replace("Within ","")||"Not set";
 const modes=preferences.modes.join(layout==="ticket"?" · ":" / ")||"Not set";
 const place=<span className="mp-band-places" title={locations.join(", ")}><span>{locations.slice(0,2).join(", ")||"Not set"}</span>{locations.length>2&&<small>+{locations.length-2}</small>}</span>;
 return <section className={"mp-panel mp-snapshot mp-snapshot-band mp-snapshot-band-"+layout+(clean?" mp-snapshot-band-clean mp-snapshot-band-"+tone:"")} data-design-id="career-snapshot" data-design-name={"Career Snapshot · Forest band "+(layout==="ticket"?"with ticket":"tiles")}>
  <div className="mp-band-head" data-design-id="snapshot-band" data-design-tokens="--primary --primary-100 --primary-200 --text-inverse --text-inverse-secondary"><div><h2><Gauge size={20} aria-hidden="true"/>Career Snapshot</h2><p>Job preferences at a glance.</p></div><ActionGroup label="career preferences" onEdit={onEdit}/></div>
  {layout==="tiles"?<div className="mp-band-tiles">
   <div className="mp-band-tile mp-violet" data-design-id="snapshot-compensation" data-design-tokens="--violet-100 --violet-200"><span className="mp-band-icon"><IndianRupee size={16} aria-hidden="true"/></span><div><span>{payLabel}</span><strong>{pay}</strong></div></div>
   <div className="mp-band-tile mp-teal" data-design-id="snapshot-availability" data-design-tokens="--teal-100 --teal-200"><span className="mp-band-icon"><Clock3 size={16} aria-hidden="true"/></span><div><span>{availabilityLabel}</span><strong>{availability}</strong></div></div>
   <div className="mp-band-tile mp-blue" data-design-id="snapshot-work-mode" data-design-tokens="--secondary --secondary-400"><span className="mp-band-icon"><BriefcaseBusiness size={16} aria-hidden="true"/></span><div><span>Work Mode</span><strong>{modes}</strong></div></div>
   <div className="mp-band-tile mp-ivory" data-design-id="snapshot-locations" data-design-tokens="--text-warm-neutral --border-warm-ivory"><span className="mp-band-icon"><MapPin size={16} aria-hidden="true"/></span><div><span>Preferred Locations</span><strong>{place}</strong></div></div>
  </div>:<div className="mp-band-ticket-wrap"><div className="mp-band-ticket">
   <div className="mp-band-ticket-top" data-design-id="snapshot-compensation" data-design-tokens="--violet-100 --violet-200 --violet-300"><div><span className="mp-band-kicker">{payLabel}</span><strong className="mp-band-pay">{unit?pay.slice(0,-4):pay}{unit&&<small>{unit}</small>}</strong></div><span className="mp-band-icon mp-violet"><IndianRupee size={16} aria-hidden="true"/></span></div>
   {!clean&&<div className="mp-band-perf" aria-hidden="true"/>}
   <dl className="mp-band-details">
    <div data-design-id="snapshot-availability"><dt><Clock3 size={13} className="mp-ic-teal" aria-hidden="true"/>{availabilityLabel}</dt><dd>{availability}</dd></div>
    <div data-design-id="snapshot-work-mode"><dt><BriefcaseBusiness size={13} className="mp-ic-blue" aria-hidden="true"/>Work mode</dt><dd>{modes}</dd></div>
    <div data-design-id="snapshot-locations"><dt><MapPin size={13} className="mp-ic-ivory" aria-hidden="true"/>Locations</dt><dd>{place}</dd></div>
   </dl>
  </div></div>}
 </section>;
}
/** What a page assistant can read and change. */
export type ProfileAssistantApi={summary:string;setSummary:(text:string)=>void;sections:{id:string;label:string;count:number}[];modes:string[];locations:string[];/** A form is open in the library, so another section cannot open. */editing:boolean;openSection:(id:string)=>void};
export function MyProfilePage({assistant,variant="a",snapshotStyle="metrics",profileStyle="default",skillWorkflow=false}:{assistant?:(api:ProfileAssistantApi)=>ReactNode;variant?:"a"|"b"|"c";snapshotStyle?:"metrics"|"refined-metrics"|"pass"|"band-tiles"|"band-ticket"|"band-ticket-clean"|"band-ticket-mineral";profileStyle?:"default"|"forest";skillWorkflow?:boolean}={}){
 const refined=variant==="b"||variant==="c";
 const [profile,setProfile]=useState<Profile>(initialProfile);
 const [photo,setPhoto]=useState("");
 const [profileDraft,setProfileDraft]=useState<Profile|null>(null);
 const [roles,setRoles]=useState<Role[]>(initialRoles);
 const [defaultRole,setDefaultRole]=useState("frontend");
 const [roleDraft,setRoleDraft]=useState<Role|null>(null);
 const [roleDelete,setRoleDelete]=useState<Role|null>(null);
 const [section,setSection]=useState<Section>(skillWorkflow?"skills":"overview");
 const scrollRef=useRef<HTMLDivElement>(null);
 const detailsRef=useRef<HTMLElement>(null);
 const [libraryPinned,setLibraryPinned]=useState(false);
 const updatePinned=useCallback(()=>{const el=scrollRef.current;if(el)setLibraryPinned(el.scrollHeight-el.clientHeight-el.scrollTop<=2);},[]);
 useEffect(()=>{const el=scrollRef.current;if(!el)return;const observer=new ResizeObserver(updatePinned);observer.observe(el);if(el.firstElementChild)observer.observe(el.firstElementChild);updatePinned();return()=>observer.disconnect();},[updatePinned]);
 useEffect(()=>{if(detailsRef.current)detailsRef.current.scrollTop=0;},[section]);
 const [editing,setEditing]=useState(false);
 const [,setRecordRevision]=useState(0);
 const refreshCounts=useCallback(()=>setRecordRevision(n=>n+1),[]);
 const [preferences,setPreferences]=useState(()=>getCareerPreferences());
 const [preferencesEdited,setPreferencesEdited]=useState(()=>preferencesTouched||hasPreferences(getCareerPreferences()));
 const [preferencesDialog,setPreferencesDialog]=useState<"snapshot"|"full"|null>(null);
 const [summary,setSummary]=useState("Frontend developer experienced in building scalable, accessible and user-friendly web applications using modern frontend technologies.");
 const [summaryDraft,setSummaryDraft]=useState<string|null>(null);
 const [links,setLinks]=useState<Presence[]>([]);
 const [linkDraft,setLinkDraft]=useState<Presence|null>(null);
 const [linkError,setLinkError]=useState("");
 const [linkDelete,setLinkDelete]=useState<Presence|null>(null);
 const [profileError,setProfileError]=useState("");
 const [roleError,setRoleError]=useState("");
 const initials=profile.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase();
 const counts={experience:getSavedExperienceCount(),education:getSavedEducationCount(),skills:getSavedSkillCount(),projects:getSavedAdditionalCount("projects"),certifications:getSavedAdditionalCount("certifications"),links:links.length};
 const snapshot=useMemo(()=>preferencesEdited||hasPreferences(preferences)?preferences:{...preferences,...samplePreferences},[preferencesEdited,preferences]);
 useEffect(()=>{
   if(preferencesDialog||(section!=="preferences"&&section!=="overview"))return;
   const apply=(next:ReturnType<typeof getCareerPreferences>)=>{preferencesTouched=true;setPreferences(next);setPreferencesEdited(true);};
   return useTestData.getState().register(pageKey,{
     run:action=>apply(action==="reset"?setCareerPreviewData("reset"):setCareerPreviewData("import",samplePreferencesTestData)),
     importData:data=>apply(setCareerPreviewData("import",data)),
     exportData:()=>snapshot,
   });
 },[section,snapshot,preferencesDialog]);
 function choose(next:Section){
   if(editing&&next!==section)return;
   setSection(next);
 }
 function openRole(role?:Role){setRoleError("");setRoleDraft(role?{...role}:{id:crypto.randomUUID(),name:""});}
 function saveRole(){if(!roleDraft)return;const name=roleDraft.name.trim();if(!name){setRoleError("Enter a role name.");return;}if(roles.some(r=>r.id!==roleDraft.id&&r.name.toLowerCase()===name.toLowerCase())){setRoleError("A profile already uses that name.");return;}setRoles(old=>old.some(r=>r.id===roleDraft.id)?old.map(r=>r.id===roleDraft.id?{...roleDraft,name}:r):[...old,{...roleDraft,name}]);if(!roles.length)setDefaultRole(roleDraft.id);setRoleDraft(null);}
 function openLink(link?:Presence){setLinkError("");setLinkDraft(link?{...link}:{id:crypto.randomUUID(),name:"",url:""});}
 function saveLink(){if(!linkDraft)return;let url:URL;try{url=new URL(linkDraft.url);if(!["http:","https:"].includes(url.protocol))throw Error();}catch{setLinkError("Enter a valid HTTP or HTTPS link.");return;}if(!linkDraft.name.trim()){setLinkError("Enter a link label.");return;}const item={...linkDraft,name:linkDraft.name.trim(),url:url.href};setLinks(old=>old.some(l=>l.id===item.id)?old.map(l=>l.id===item.id?item:l):[...old,item]);setLinkDraft(null);}
 function openSection(id:string){const next=navigation.find(item=>item.id===id);if(!next)return;choose(next.id);document.querySelector("[data-design-id=career-library]")?.scrollIntoView({block:"end"});}
 return <ApplicationLayout activeItem="my-profile" designVariant={variant} overlay={assistant?.({summary,setSummary,sections:navigation.flatMap(({id,label})=>id in counts?[{id,label,count:counts[id as keyof typeof counts]}]:[]),modes:snapshot.modes,locations:snapshot.locations,editing,openSection})}>
  <div className="mp-page-scroll" ref={scrollRef} onScroll={updatePinned} data-library-pinned={libraryPinned} data-design-id="my-profile-scroll"><div className="mp-page" data-design-id="my-profile-page" data-design-tokens="--surface-page --text-primary">
   <header className="mp-page-head"><h1>{refined&&<UserRound size={24} aria-hidden="true"/>}My Profile</h1><p>Manage your profile, role profiles and career library.</p></header>
   {profileStyle==="forest"?<section className="mp-panel mp-identity mp-identity-forest" data-design-id="profile-information" data-design-name="Profile card · Forest" data-design-tokens="--primary --primary-100 --primary-200 --text-inverse --text-inverse-secondary">
    <div className="mp-forest-who"><div className="mp-photo"><div className="mp-avatar">{photo?<img src={photo} alt="Profile"/>:initials}</div><label className="mp-photo-edit" title="Change profile photo"><Camera size={14}/><input type="file" accept="image/*" aria-label="Change profile photo" onChange={e=>{const file=e.target.files?.[0];if(!file||!file.type.startsWith("image/"))return;const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==="string")setPhoto(reader.result);};reader.readAsDataURL(file);}}/></label></div><div className="mp-identity-copy"><span className="mp-forest-kicker">ResKit profile</span><h2>{profile.name}</h2><p>Frontend Developer · Northstar Labs</p></div></div>
    <dl className="mp-forest-contact"><div><dt><MapPin size={13} aria-hidden="true"/>Location</dt><dd>{profile.location||"Location not added"}</dd></div><div><dt><Mail size={13} aria-hidden="true"/>Email</dt><dd>{profile.email||"Email not added"}</dd></div><div><dt><Phone size={13} aria-hidden="true"/>Phone</dt><dd>{profile.phone||"Phone not added"}</dd></div></dl>
    <ActionGroup label="profile" onEdit={()=>{setProfileError("");setProfileDraft({...profile});}}/>
   </section>:<section className="mp-panel mp-identity" data-design-id="profile-information">
    <div className="mp-photo"><div className="mp-avatar">{photo?<img src={photo} alt="Profile"/>:initials}</div><label className="mp-photo-edit" title="Change profile photo"><Camera size={14}/><input type="file" accept="image/*" aria-label="Change profile photo" onChange={e=>{const file=e.target.files?.[0];if(!file||!file.type.startsWith("image/"))return;const reader=new FileReader();reader.onload=()=>{if(typeof reader.result==="string")setPhoto(reader.result);};reader.readAsDataURL(file);}}/></label></div>
    <div className="mp-identity-copy"><h2>{profile.name}</h2><p><MapPin size={16}/>{profile.location||"Location not added"}</p><div className="mp-contact"><span><Mail size={16}/>{profile.email||"Email not added"}</span><i/><span><Phone size={16}/>{profile.phone||"Phone not added"}</span></div></div>
    <ActionGroup label="profile" onEdit={()=>{setProfileError("");setProfileDraft({...profile});}}/>
   </section>}
   <div className="mp-top-grid">
    {snapshotStyle==="refined-metrics"?<SnapshotMetricCards preferences={snapshot} onEdit={()=>setPreferencesDialog("snapshot")}/>:snapshotStyle==="band-ticket-clean"||snapshotStyle==="band-ticket-mineral"?<SnapshotBand layout="ticket" clean tone={snapshotStyle==="band-ticket-mineral"?"mineral":"forest"} preferences={snapshot} onEdit={()=>setPreferencesDialog("snapshot")}/>:snapshotStyle==="band-tiles"||snapshotStyle==="band-ticket"?<SnapshotBand layout={snapshotStyle==="band-tiles"?"tiles":"ticket"} preferences={snapshot} onEdit={()=>setPreferencesDialog("snapshot")}/>:snapshotStyle==="pass"?<SnapshotPass preferences={snapshot} onEdit={()=>setPreferencesDialog("snapshot")}/>:<Snapshot refined={variant==="b"} preferences={snapshot} onEdit={()=>setPreferencesDialog("snapshot")}/>}
    <section className="mp-panel mp-roles" data-design-id="role-profiles">
     <div className="mp-section-head"><div><div className="mp-count-head"><h2>{variant==="b"&&<ContactRound size={20} aria-hidden="true"/>}Role Profiles</h2><span className="mp-count">{roles.length}</span></div><p>Manage tailored profiles for different roles.</p></div><button type="button" className="mp-primary" onClick={()=>openRole()}><Plus size={16}/>Create Role Profile</button></div>
     <div className="mp-role-list">{roles.map((role,i)=><article key={role.id} className={"mp-role-row"+(defaultRole===role.id?" mp-default":"")} data-design-id={"role-"+role.id}>
       <NumberAvatar number={i+1}/><div className="mp-role-copy"><div><h3>{role.name}</h3>{defaultRole===role.id&&<span className="mp-default-badge">Default</span>}</div><p><History size={12}/>Profile preview</p></div>
       <ActionGroup label={role.name} onEdit={()=>openRole(role)} actions={[{label:"Ask AI about this role",onSelect:()=>window.location.assign("/designs/ask-ai/overview?variant=b&role="+encodeURIComponent(role.id)+"&roleName="+encodeURIComponent(role.name))},...(defaultRole!==role.id?[{label:"Set as default",onSelect:()=>setDefaultRole(role.id)}]:[]),{label:"Delete profile",destructive:true,onSelect:()=>setRoleDelete(role)}]}/>
       <button className="mp-role-chevron" type="button" aria-label={"Open settings for "+role.name} title="Open role profile settings" onClick={()=>openRole(role)}><ChevronRight size={16}/></button>
     </article>)}{!roles.length&&<p className="mp-empty-roles">No role profiles yet. Create a profile for your target role.</p>}</div>
    </section>
   </div>
   <section className="mp-panel mp-library" data-design-id="career-library">
    <div className="mp-section-head"><div><h2>{variant==="b"&&<Library size={20} aria-hidden="true"/>}Career Library</h2><p>Manage reusable career information across your role profiles and resumes.</p></div></div>
    <div className="mp-library-grid"><nav className="mp-library-nav" aria-label="Career Library sections">
      {navigation.map(({id,label,Icon})=><button className={"mp-library-item"+(section===id?" mp-selected":"")} key={id} type="button" disabled={editing&&section!==id} aria-current={section===id?"page":undefined} onClick={()=>choose(id)} data-design-id={"library-"+id}><Icon size={18}/><span>{label}</span>{id in counts&&<small>{counts[id as keyof typeof counts]}</small>}</button>)}
    </nav>
    <section className="mp-library-content" ref={detailsRef} aria-label={navigation.find(n=>n.id===section)?.label} data-design-id="career-library-content">
      {section==="overview"&&<><div className="mp-overview-head"><h2>{refined&&<LayoutGrid size={20} aria-hidden="true"/>}Professional Overview</h2><p>Your core professional information.</p></div><div className="mp-overview-metrics" data-design-id="professional-metrics" data-design-tokens="--secondary-300 --secondary-400"><div><span>Current role</span><strong>Frontend Developer</strong></div><div><span>Current company</span><strong>Northstar Labs</strong></div><div><span>Total experience</span><strong>4.5 years</strong></div></div>
       <div className="mp-summary"><div className="mp-section-head"><h3>{refined&&<FileText size={16} aria-hidden="true"/>}Professional Summary</h3><ActionGroup label="professional summary" onEdit={()=>setSummaryDraft(summary)}/></div><p className="mp-summary-value" data-design-id="professional-summary-value" data-design-tokens="--surface-input --border-default --text-primary">{summary||"No professional summary added."}</p></div></>}
      {section==="experience"&&<ProfessionalBackgroundPage refined={refined} embedded onEditingChange={setEditing} onRecordsChange={refreshCounts} pageKey={pageKey}/>}
      {section==="education"&&<EducationSection refined={refined} dialogMode onEditingChange={setEditing} onRecordsChange={refreshCounts} pageKey={pageKey}/>}
      {section==="skills"&&(skillWorkflow?<SkillHub onEditingChange={setEditing} onRecordsChange={refreshCounts}><SkillsSection refined={refined} dialogMode onEditingChange={setEditing} onRecordsChange={refreshCounts} pageKey={pageKey}/></SkillHub>:<SkillsSection refined={refined} dialogMode onEditingChange={setEditing} onRecordsChange={refreshCounts} pageKey={pageKey}/>)}
      {(section==="projects"||section==="certifications")&&<AdditionalSection refined={refined} key={section} onlyGroup={section} onEditingChange={setEditing} onRecordsChange={refreshCounts} pageKey={pageKey}/>}
      {skillWorkflow&&section==="projects"&&<ProjectSkillPanel onEditingChange={setEditing} onRecordsChange={refreshCounts}/>}
      {section==="preferences"&&<CareerPreferencesOverview refined={refined} preferences={snapshot} compensation={salary(snapshot)} onEdit={()=>setPreferencesDialog("full")}/>}
      {section==="links"&&<><div className="mp-section-head"><div><h2>{refined&&<Link2 size={20} aria-hidden="true"/>}Links &amp; Presence</h2><p>Add portfolio and professional profile links.</p></div><button type="button" className="mp-primary" onClick={()=>openLink()}><Plus size={16}/>Add Link</button></div>{links.length?<div className="mp-role-list">{links.map(link=><article className="mp-role-row" key={link.id}><NumberAvatar number={links.indexOf(link)+1}/><div className="mp-role-copy"><h3>{link.name}</h3><a href={link.url} target="_blank" rel="noreferrer">{link.url}</a></div><ActionGroup label={link.name} onEdit={()=>openLink(link)} actions={[{label:"Delete link",destructive:true,onSelect:()=>setLinkDelete(link)}]}/></article>)}</div>:<EmptyState title="No links added yet" description="Add your portfolio or professional profiles."><button type="button" className="mp-primary" onClick={()=>openLink()}>Add Link</button></EmptyState>}</>}
    </section></div>
   </section>
  </div></div>
  {preferencesDialog&&<CareerPreferencesPage dialogMode snapshotOnly={preferencesDialog==="snapshot"} registerPreviewData={false} pageKey={pageKey} initialValues={snapshot} onCancel={()=>setPreferencesDialog(null)} onSaved={()=>{preferencesTouched=true;setPreferences(getCareerPreferences());setPreferencesEdited(true);setPreferencesDialog(null);}}/>}
  {profileDraft&&<FormDialog title="Edit Profile" description="Update your personal information." submitLabel="Save changes" onCancel={()=>setProfileDraft(null)} onSubmit={()=>{if(!profileDraft.name.trim()){setProfileError("Enter your name.");return;}setProfile({...profileDraft,name:profileDraft.name.trim()});setProfileDraft(null);}}><TextField label="Full name" required value={profileDraft.name} error={profileError||undefined} onChange={e=>setProfileDraft({...profileDraft,name:e.target.value})}/><TextField label="Location" optional value={profileDraft.location} onChange={e=>setProfileDraft({...profileDraft,location:e.target.value})}/><TextField label="Email" type="email" optional value={profileDraft.email} onChange={e=>setProfileDraft({...profileDraft,email:e.target.value})}/><TextField label="Phone" type="tel" optional value={profileDraft.phone} onChange={e=>setProfileDraft({...profileDraft,phone:e.target.value})}/></FormDialog>}
  {roleDraft&&<FormDialog title={roles.some(r=>r.id===roleDraft.id)?"Edit Role Profile":"Create Role Profile"} description="Choose a name for your target role." submitLabel="Save profile" onCancel={()=>setRoleDraft(null)} onSubmit={saveRole}><TextField required label="Role profile name" help={variant==="c"?"Choose a clear role name to distinguish it from your other profiles.":undefined} value={roleDraft.name} error={roleError||undefined} onChange={e=>setRoleDraft({...roleDraft,name:e.target.value})}/></FormDialog>}
  {roleDelete&&<ConfirmDialog title="Delete role profile?" confirmLabel="Delete profile" onCancel={()=>setRoleDelete(null)} onConfirm={()=>{const remaining=roles.filter(r=>r.id!==roleDelete.id);setRoles(remaining);if(defaultRole===roleDelete.id)setDefaultRole(remaining[0]?.id??"");setRoleDelete(null);}}><p>{roleDelete.name} will be removed from this preview.</p></ConfirmDialog>}
  {summaryDraft!==null&&<FormDialog title="Edit Professional Summary" description={variant==="c"?"Introduce your professional background and the value you bring to a role.":undefined} submitLabel="Save changes" onCancel={()=>setSummaryDraft(null)} onSubmit={()=>{setSummary(summaryDraft.trim());setSummaryDraft(null);}}><TextAreaField label="Professional summary" help={variant==="c"?"Highlight your experience, strengths and career focus in 2–3 sentences.":undefined} rows={6} value={summaryDraft} onChange={e=>setSummaryDraft(e.target.value)}/></FormDialog>}
  {linkDraft&&<FormDialog title="Professional Link" description={variant==="c"?"Add a link that showcases your work or professional presence.":undefined} submitLabel="Save link" onCancel={()=>setLinkDraft(null)} onSubmit={saveLink}><TextField label="Label" help={variant==="c"?"Use a short label such as Portfolio, LinkedIn or GitHub.":undefined} required value={linkDraft.name} onChange={e=>setLinkDraft({...linkDraft,name:e.target.value})}/><TextField label="URL" type="url" required value={linkDraft.url} error={linkError||undefined} onChange={e=>setLinkDraft({...linkDraft,url:e.target.value})}/></FormDialog>}
  {linkDelete&&<ConfirmDialog title="Delete link?" confirmLabel="Delete link" onCancel={()=>setLinkDelete(null)} onConfirm={()=>{setLinks(old=>old.filter(l=>l.id!==linkDelete.id));setLinkDelete(null);}}><p>{linkDelete.name} will be removed from your profile.</p></ConfirmDialog>}
 </ApplicationLayout>;
}
