import { CircleCheck, CalendarDays, ExternalLink } from "lucide-react";
import { LinkedSkillChips } from "../skills/LinkedSkillChips";
import { TechStackField } from "../skills/TechStackField";
import { AdditionalEntryCard } from "../../../../../design-system/components/AdditionalEntryCard";
import { Checkbox, SelectField, TextField, TextAreaField } from "../../../../../design-system/forms/FormControls";
import { MonthYearField, TagInput, RepeatableFieldList } from "../../../../../design-system/forms/AdvancedFields";
import { complete, format, safeUrl } from "./fixtures";
import { projectTypes, publicationTypes } from "./additionalData";
import type { OtherEntry } from "./additionalData";
import { ProjectThumbnailField, ProjectThumbnail } from "./ProjectThumbnail";

export function OtherEntryFields({item,onChange,errors,refined=false}:{refined?:boolean;item:OtherEntry;onChange:(item:OtherEntry)=>void;errors:Record<string,string>}) {
 const update=<K extends keyof OtherEntry,>(key:K,value:OtherEntry[K])=>onChange({...item,[key]:value});
 const project=item.group==="projects",publication=item.group==="publications",award=item.group==="awards",volunteer=item.group==="volunteer";
 const range=project||volunteer;
 const types=project?projectTypes:publicationTypes;
 return <>
   <TextField label={project?"Project name":publication?"Publication title":award?"Award / honor name":"Organization name"} required value={item.name} error={errors.name||undefined} onChange={e=>update("name",e.target.value)} placeholder={project?"e.g. Portfolio website":publication?"Enter publication title":award?"Enter award or honor name":"Enter organization name"}/>
   {project&&refined&&<ProjectThumbnailField value={item.thumbnail??""} onChange={v=>update("thumbnail",v)}/>}
   {range&&<TextField label={volunteer?"Volunteer role":"Your role"} required={volunteer} optional={!volunteer} value={item.role} error={errors.role||undefined} onChange={e=>update("role",e.target.value)} placeholder={volunteer?"e.g. Volunteer mentor":"e.g. Frontend developer"}/>}
   {(project||publication)&&<SelectField label={project?"Project type":"Publication type"} optional value={item.type} error={errors.type||undefined} onChange={e=>update("type",e.target.value)}><option value="">Select type</option>{types.map(t=><option key={t}>{t}</option>)}</SelectField>}
   <TextField label={project?"Associated organization":publication?"Publisher / publication venue":award?"Issuing organization":"Cause / focus area"} optional value={item.organization} onChange={e=>update("organization",e.target.value)} placeholder={volunteer?"e.g. Education, environment":"Enter organization or institution"}/>
   {publication&&<TagInput label="Authors / co-authors" optional values={item.authors} onChange={v=>update("authors",v)} placeholder="Enter author name"/>}
   {range?<><div className="pb-pair"><MonthYearField label="Start date (Optional)" value={item.start} onChange={v=>update("start",v)} error={errors.start||undefined}/><MonthYearField label="End date (Optional)" value={item.end} onChange={v=>update("end",v)} disabled={item.current} error={errors.end||undefined}/></div><Checkbox checked={item.current} onChange={e=>update("current",e.target.checked)}>{project?"This project is ongoing":"I currently volunteer here"}</Checkbox></>:<MonthYearField label={publication?"Publication date (Optional)":"Award date (Optional)"} value={item.start} onChange={v=>update("start",v)} error={errors.start||undefined}/>}
   <hr/>
   {project?<div className="pb-pair"><TextField label="Project URL" optional type="url" value={item.url} error={errors.url||undefined} onChange={e=>update("url",e.target.value)} placeholder="https://..."/><TextField label="Repository URL" optional type="url" value={item.secondaryUrl} error={errors.secondaryUrl||undefined} onChange={e=>update("secondaryUrl",e.target.value)} placeholder="https://..."/></div>:<TextField label={publication?"Publication URL":award?"Award / reference URL":"Organization URL"} optional type="url" value={item.url} error={errors.url||undefined} onChange={e=>update("url",e.target.value)} placeholder="https://..."/>}
   {range&&<TechStackField label={project?"Technologies / skills":"Related skills"} values={item.skills} onChange={v=>update("skills",v)} placeholder="Enter a skill" noun={project?"project":"certificate"}/>}
   <TextAreaField label={publication?"Abstract / summary":"Description"} help={refined?(project?"Explain the project’s purpose, your contribution and its outcome.":publication?"Summarize the research, findings or contribution.":award?"Explain the achievement and why it was recognized.":"Describe your contribution and the impact of your volunteer work."):undefined} optional rows={3} value={item.description} onChange={e=>update("description",e.target.value)} placeholder={project?"Describe the project and its purpose.":publication?"Summarize the published work.":award?"Describe the recognition and why it was awarded.":"Describe your volunteer work."}/>
   {range&&<RepeatableFieldList label={project?"Key contributions / achievements":"Responsibilities / impact"} itemLabel="contribution" values={item.highlights} onChange={v=>update("highlights",v)} placeholder="Describe your contribution or impact."/>}
 </>;
}
export function OtherSavedCard({item,number,onEdit,onDelete,refined=false}:{refined?:boolean;item:OtherEntry;number:number;onEdit:()=>void;onDelete:()=>void}){
 const project=item.group==="projects",publication=item.group==="publications",award=item.group==="awards";
 const range=project||item.group==="volunteer";
 const start=complete(item.start)?format(item.start):"",end=item.current?"Present":complete(item.end)?format(item.end):"";
 const date=range?(start&&end?start+" – "+end:start?"Started "+start:item.current?"Present":end?"Ended "+end:""):start;
 const subtitle=[item.role,item.organization,item.type].filter(Boolean).join(" · ");
 const links=[{url:item.url,label:project?(refined?"Live project":"View project"):publication?"View publication":award?"View reference":"View organization"},{url:project?item.secondaryUrl:"",label:refined?"Source code":"View repository"}].filter(l=>safeUrl(l.url));
 const details=!!(item.description||item.skills.length||item.authors.length||item.highlights.length);
 const descriptionSection=item.description&&<section className="pb-detail-description"><h4>{publication?"Abstract / summary":project&&refined?"Project description":"Description"}</h4><p>{item.description}</p></section>;
 const thumbnail=refined&&project?<ProjectThumbnail src={item.thumbnail} title={item.name}/>:undefined;
 return <AdditionalEntryCard compactDetails={refined} number={number} thumbnail={thumbnail} title={item.name} subtitle={subtitle} metadata={date||refined&&project?<>{date&&<span><CalendarDays size={13}/>{date}</span>}{refined&&project&&(item.current||end)&&<span className="pb-project-status">{item.current?"Ongoing":"Completed"}</span>}</>:undefined} actions={links.length?links.map(l=><a key={l.label} className="pb-cert-link" href={l.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={13}/>{l.label}</a>):undefined} onEdit={onEdit} onDelete={onDelete}>
 {details?<div className={"pb-cert-details"+(project&&refined?" pb-project-details":"")}>
 {item.authors.length>0&&<section className="pb-detail-authors"><h4>Authors</h4><p>{item.authors.join(", ")}</p></section>}
 {refined&&project&&descriptionSection}
 {item.skills.length>0&&<section className="pb-detail-skills"><h4>{project?"Technologies / skills":"Related skills"}</h4><LinkedSkillChips names={item.skills}/></section>}
 {!(refined&&project)&&descriptionSection}
 {item.highlights.length>0&&<section className="pb-detail-impact"><h4>{project?"Key contributions / achievements":"Responsibilities / impact"}</h4><ul className="pb-additional-highlights">{item.highlights.map(h=><li key={h.id}><CircleCheck size={14} aria-hidden="true"/><span>{h.value}</span></li>)}</ul></section>}
 </div>:null}
 </AdditionalEntryCard>;
}
