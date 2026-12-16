import type { CSSProperties } from "react";
import { dateRange, recordHasContent } from "../resume-data";
import type { ResumeDocument, ResumeRecord, SectionKind } from "../resume.types";

function Entry({entry,kind,doc}:{entry:ResumeRecord;kind:SectionKind;doc:ResumeDocument}) {
 const v=entry.values;
 const dates=dateRange(v,doc.settings,kind,entry.current);
 const lines=(v.description||"").split(/\n/).map(l=>l.trim()).filter(Boolean);
 if(kind==="summary"||kind==="preferences")return <p>{v.description}</p>;
 if(kind==="skills")return <p>{v.description?.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).join(" · ")}</p>;
 if(kind==="links")return <p><strong>{v.title}</strong>{v.url&&` · ${v.url}`}</p>;
 return <div className="rs-paper-entry">
  <div className="rs-paper-entry-head"><strong>{v.title}</strong>{dates&&<span>{dates}</span>}</div>
  {(v.organization||v.location)&&<div className="rs-paper-meta">{[v.organization,v.location].filter(Boolean).join(" · ")}</div>}
  {v.url&&<p className="rs-paper-link">{v.url}</p>}
  {!!lines.length&&(kind==="experience"||kind==="volunteer"||kind==="projects"?<ul>{lines.map((line,i)=><li key={i}>{line.replace(/^[-•]\s*/,"")}</li>)}</ul>:<p>{lines.join(" ")}</p>)}
 </div>;
}
export function ResumePreview({doc,designId="resume-document"}:{doc:ResumeDocument;designId?:string}) {
 const s=doc.settings;
 const personal=doc.sections.find(x=>x.kind==="personal"&&x.visible)?.records[0]?.values??{};
 const style={"--rs-paper-font":s.font,"--rs-paper-size":`${s.fontSize}pt`,"--rs-paper-heading":`${s.headingSize}pt`,"--rs-paper-leading":s.lineHeight,"--rs-paper-space":`${s.sectionSpacing}px`,"--rs-paper-margin":`${s.margin}px`,"--rs-paper-accent":s.accent} as CSSProperties;
 return <article className="rs-paper" data-template={s.template} data-bullet={s.bullet} style={style} aria-label="Live resume document" data-design-id={designId}>
  {Object.values(personal).some(Boolean)&&<header className="rs-paper-head"><h1>{personal.name||"Your name"}</h1>{personal.headline&&<p className="rs-paper-headline">{personal.headline}</p>}<p className="rs-paper-contact">{[personal.email,personal.phone,personal.location,personal.website].filter(Boolean).join("  ·  ")}</p></header>}
  {doc.sections.filter(x=>x.visible&&x.kind!=="personal"&&x.records.some(recordHasContent)).map(section=><section className="rs-paper-section" key={section.id}><h2>{section.title}</h2>{section.records.filter(recordHasContent).map(entry=><Entry key={entry.id} entry={entry} kind={section.kind} doc={doc}/>)}</section>)}
 </article>;
}
