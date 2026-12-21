import { templates, getTemplate } from "./templates";
import type { ResumeDocument } from "./resume.types";

export type AtsIssue = { id: string; level: "error"|"warning"; message: string };

/** Lato ships with the app and is embedded in the PDF, so it never falls back. Fonts every ATS and OS can embed or substitute without changing glyphs. */
export const atsSafeFonts = ["Arial","Calibri","Georgia","Times New Roman","Verdana","Cambria","Helvetica","Garamond","Lato"];
/** Headings parsers reliably map to a section; custom titles are allowed but flagged. */
const standardHeading = /^(professional )?summary|^(work |professional )?experience|^education|^skills|^projects|^certifications|^languages|^awards|^volunteer|^links|^career (objective|preferences)|^objective|^profile/i;

export function lintResume(doc: ResumeDocument): AtsIssue[] {
  const issues: AtsIssue[] = [];
  const s = doc.settings;
  const personal = doc.sections.find(x=>x.kind==="personal")?.records[0]?.values ?? {};
  if (!personal.name?.trim()) issues.push({id:"name",level:"error",message:"Add your full name — parsers read it from the top of the page."});
  if (!personal.email?.trim()) issues.push({id:"email",level:"error",message:"Add an email address so recruiters can reach you."});
  if (!personal.phone?.trim()) issues.push({id:"phone",level:"warning",message:"Add a phone number; many portals require one."});
  if (!atsSafeFonts.includes(s.font)) issues.push({id:"font",level:"warning",message:`${s.font} may be replaced by another font in some systems. Use ${atsSafeFonts.slice(0,3).join(", ")} or similar.`});
  if (s.fontSize < 9.5) issues.push({id:"font-size",level:"warning",message:"Body text under 9.5pt can be misread and is hard for people to scan."});
  if (s.margin < 28) issues.push({id:"margin",level:"warning",message:"Very narrow margins can cut off text when portals re-render the PDF."});
  if (s.bullet==="square") issues.push({id:"bullet",level:"warning",message:"Square bullets can turn into boxes or question marks in older systems like Taleo. Use round bullets or dashes."});
  for (const sec of doc.sections) {
    if (!sec.visible || sec.kind==="personal" || sec.kind==="custom") continue;
    if (!standardHeading.test(sec.title.trim())) issues.push({id:`heading-${sec.id}`,level:"warning",message:`"${sec.title}" is a non-standard heading. Parsers may not recognise the section.`});
  }
  const hasExperience = doc.sections.some(x=>x.visible&&(x.kind==="experience"||x.kind==="education")&&x.records.some(r=>Object.values(r.values).some(v=>v.trim())));
  if (!hasExperience) issues.push({id:"content",level:"warning",message:"Add work experience or education — these are the core of every parser's output."});
  return issues;
}

/** Build-time check that every template honours the ATS contract. Returns problems (empty = pass). */
export function validateTemplates(): string[] {
  const problems: string[] = [];
  for (const t of templates) {
    if (t.ats.columns!==1 || !t.ats.textOnly) problems.push(`${t.id}: must be single column and text only`);
    if (!atsSafeFonts.includes(t.defaults.font)) problems.push(`${t.id}: font ${t.defaults.font} is not ATS-safe`);
    if (t.defaults.fontSize < 10) problems.push(`${t.id}: body size ${t.defaults.fontSize}pt is below 10pt`);
    if (t.defaults.margin < 32) problems.push(`${t.id}: margin ${t.defaults.margin}px is too narrow`);
    if (t.defaults.bullet==="square") problems.push(`${t.id}: square bullets are not ATS-safe`);
    if (getTemplate(t.id).id !== t.id) problems.push(`${t.id}: duplicate id`);
  }
  if (new Set(templates.map(t=>t.id)).size !== templates.length) problems.push("duplicate template ids");
  return problems;
}
