/**
 * Resume template catalogue.
 *
 * A template is a data spec, not a component: one renderer (ResumePreview)
 * and one stylesheet turn a spec into the live preview and the PDF. Adding a
 * template means adding an entry here — nothing else.
 *
 * ATS contract (enforced by the type and by ats-lint.ts; see also the PDF text-layer check):
 *  - separators are "|" and ","; never "·", arrows or symbols that some parsers turn into "?"
 *  - single column, one linear reading order, no sidebars or tables
 *  - real text only: no photos, icons, images of text or text boxes
 *  - standard section names, safe fonts, decoration limited to CSS rules
 *    and colour that do not change the text stream
 */
import type { ResumeSettings } from "./resume.types";

export const templateIds = ["modern","classic","compact","creative","harvard","executive","technical","plain","banner","refined","engineer","engineer-blue","academic","navy"] as const;
export type TemplateId = (typeof templateIds)[number];

export type TemplateSpec = {
  id: TemplateId;
  name: string;
  description: string;
  bestFor: string;
  tone: "green"|"blue"|"slate"|"gold"|"ink";
  /** ATS guarantees. `columns` is the literal 1 so a multi-column template cannot be added. */
  ats: { columns: 1; textOnly: true };
  /** "title-first": job title bold, then company. "org-first": company bold + dates, then italic role + location. */
  entry?: "title-first"|"org-first";
  head: { align: "left"|"center"; nameInk?: boolean; headlinePlain?: boolean; nameCase: "none"|"upper"; nameSerif?: boolean; rule: "accent"|"thin"|"none"; tint?: boolean; contactSeparator: "pipe" };
  heading: { style: "underline"|"rule"|"bar"|"leftbar"|"plain"; case: "upper"|"title"|"caps"; serif?: boolean; light?: boolean; spacing: number };
  /** Whether the user's accent colour is used (false → pure black ink, the most conservative output). */
  useAccent: boolean;
  /** Applied when the template is selected or settings are reset. */
  defaults: Pick<ResumeSettings,"font"|"fontSize"|"headingSize"|"lineHeight"|"sectionSpacing"|"margin"|"bullet"> & { accent?: string };
};

const base = { font:"Arial", fontSize:10.5, headingSize:12, lineHeight:1.35, sectionSpacing:14, margin:42, bullet:"disc" } as const;
const ats = { columns:1, textOnly:true } as const;

export const templates: readonly TemplateSpec[] = [
  { id:"modern", name:"Modern", description:"A clean, balanced layout for most roles.", bestFor:"Most roles", tone:"green", ats,
    head:{align:"left",nameCase:"none",rule:"accent",contactSeparator:"pipe"}, heading:{style:"underline",case:"upper",spacing:1}, useAccent:true, defaults:{...base} },
  { id:"classic", name:"Professional", description:"A structured, formal layout for corporate roles.", bestFor:"Corporate, finance, consulting", tone:"blue", ats,
    head:{align:"center",nameCase:"none",rule:"thin",contactSeparator:"pipe"}, heading:{style:"underline",case:"title",spacing:1}, useAccent:false, defaults:{...base,font:"Calibri",fontSize:11} },
  { id:"compact", name:"Minimal", description:"A compact, distraction-free layout.", bestFor:"Experienced, long histories", tone:"slate", ats,
    head:{align:"left",nameCase:"none",rule:"thin",contactSeparator:"pipe"}, heading:{style:"underline",case:"upper",spacing:.65}, useAccent:true, defaults:{...base,fontSize:10,lineHeight:1.2,sectionSpacing:9,margin:34} },
  { id:"creative", name:"Creative", description:"An expressive look with a distinctive accent.", bestFor:"Design and marketing", tone:"gold", ats,
    head:{align:"left",nameCase:"none",rule:"none",tint:true,contactSeparator:"pipe"}, heading:{style:"leftbar",case:"title",spacing:1}, useAccent:true, defaults:{...base} },
  { id:"harvard", name:"Harvard", description:"Traditional serif layout trusted by universities and recruiters.", bestFor:"Freshers, academia, law", tone:"ink", ats,
    head:{align:"center",nameCase:"upper",nameSerif:true,rule:"none",contactSeparator:"pipe"}, heading:{style:"rule",case:"upper",serif:true,spacing:1}, useAccent:false, defaults:{...base,font:"Times New Roman",fontSize:11,headingSize:11.5,lineHeight:1.25,sectionSpacing:11,margin:48} },
  { id:"executive", name:"Executive", description:"Refined serif name and spaced headings for senior profiles.", bestFor:"Senior and leadership roles", tone:"blue", ats,
    head:{align:"left",nameCase:"none",nameSerif:true,rule:"accent",contactSeparator:"pipe"}, heading:{style:"plain",case:"caps",serif:true,spacing:1.15}, useAccent:true, defaults:{...base,font:"Georgia",fontSize:10.5,lineHeight:1.4,sectionSpacing:16,margin:50} },
  { id:"technical", name:"Technical", description:"Dense and scannable, built for engineering resumes.", bestFor:"Engineering and data", tone:"slate", ats,
    head:{align:"left",nameCase:"none",rule:"none",contactSeparator:"pipe"}, heading:{style:"underline",case:"upper",spacing:.7}, useAccent:true, defaults:{...base,fontSize:10,headingSize:11,lineHeight:1.25,sectionSpacing:10,margin:36} },
  { id:"plain", name:"Plain text", description:"Zero decoration. The safest option for strict parsers and portals.", bestFor:"Strict ATS, government, large portals", tone:"ink", ats,
    head:{align:"left",nameCase:"none",rule:"none",contactSeparator:"pipe"}, heading:{style:"plain",case:"upper",spacing:1}, useAccent:false, defaults:{...base,font:"Arial",fontSize:10.5,lineHeight:1.3,sectionSpacing:13,margin:44,bullet:"dash"} },
  { id:"banner", name:"Banner", description:"Tinted section bars that guide the eye down the page.", bestFor:"Mid-level, operations, sales", tone:"green", ats,
    head:{align:"left",nameCase:"none",rule:"none",contactSeparator:"pipe"}, heading:{style:"bar",case:"upper",spacing:.9}, useAccent:true, defaults:{...base} },
  { id:"refined", name:"Refined", description:"Centred, elegant serif headings with a fine accent rule.", bestFor:"Writers, HR, healthcare", tone:"gold", ats,
    head:{align:"center",nameCase:"none",nameSerif:true,rule:"accent",contactSeparator:"pipe"}, heading:{style:"underline",case:"title",serif:true,spacing:1}, useAccent:true, defaults:{...base,font:"Georgia",fontSize:10.5,lineHeight:1.4,sectionSpacing:15,margin:48} },
  { id:"engineer", name:"Engineer", description:"Centred header, company-first entries and thin rules. A format developers trust.", bestFor:"Software, product and IT roles", tone:"ink", ats, entry:"org-first",
    head:{align:"center",nameCase:"none",nameInk:true,headlinePlain:true,rule:"none",contactSeparator:"pipe"}, heading:{style:"underline",case:"title",light:true,spacing:0}, useAccent:false, defaults:{...base,font:"Lato",fontSize:10,headingSize:11.5,lineHeight:1.25,sectionSpacing:10,margin:40} },
  { id:"engineer-blue", name:"Engineer Blue", description:"The Engineer layout with bold blue section headings.", bestFor:"Software, product and IT roles", tone:"blue", ats, entry:"org-first",
    head:{align:"center",nameCase:"none",nameInk:true,headlinePlain:true,rule:"none",contactSeparator:"pipe"}, heading:{style:"underline",case:"title",spacing:0}, useAccent:true, defaults:{...base,font:"Lato",fontSize:10,headingSize:11.5,lineHeight:1.25,sectionSpacing:10,margin:40,accent:"#1558d6"} },
  { id:"academic", name:"Academic", description:"Quiet serif layout with spaced headings, built for research and education.", bestFor:"Research, academia, graduate applications", tone:"ink", ats, entry:"org-first",
    head:{align:"left",nameCase:"none",nameSerif:true,nameInk:true,headlinePlain:true,rule:"thin",contactSeparator:"pipe"}, heading:{style:"plain",case:"caps",serif:true,spacing:1.5}, useAccent:false, defaults:{...base,font:"Georgia",fontSize:10.5,headingSize:11,lineHeight:1.4,sectionSpacing:16,margin:52} },
  { id:"navy", name:"Navy", description:"Formal centred header with navy name and rules for professional applications.", bestFor:"Professional, finance, public sector", tone:"blue", ats, entry:"org-first",
    head:{align:"center",nameCase:"none",nameSerif:true,headlinePlain:true,rule:"accent",contactSeparator:"pipe"}, heading:{style:"underline",case:"upper",serif:true,spacing:1}, useAccent:true, defaults:{...base,font:"Georgia",fontSize:10.5,headingSize:11.5,lineHeight:1.35,sectionSpacing:14,margin:46,accent:"#1f3a5f"} },
];

export const getTemplate = (id: string): TemplateSpec => templates.find(t=>t.id===id) ?? templates[0];

/** Settings a template brings with it; the user's accent colour and date format are kept. */
export const templateDefaults = (id: TemplateId): Partial<ResumeSettings> => ({ template:id, ...getTemplate(id).defaults });
