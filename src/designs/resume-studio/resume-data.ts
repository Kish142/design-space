import type { CareerProfile, FieldSpec, ResumeDocument, ResumeRecord, ResumeSection, SectionKind } from "./resume.types";

export const definitions: Record<SectionKind, { title: string; singular: string; repeatable?: boolean; fields: FieldSpec[] }> = {
  personal: { title: "Personal Details", singular: "personal details", fields: [{key:"name",label:"Full name"},{key:"headline",label:"Professional headline",help:"Use a short role title that reflects your target position."},{key:"email",label:"Email",type:"email"},{key:"phone",label:"Phone",type:"tel"},{key:"location",label:"Location"},{key:"website",label:"Portfolio or website",type:"url"}] },
  summary: { title: "Professional Summary", singular: "summary", fields: [{key:"description",label:"Professional summary",help:"Highlight your experience, strengths and career focus in 2–3 sentences.",placeholder:"Describe your experience and strengths",multiline:true,polish:true}] },
  experience: { title: "Work Experience", singular: "experience", repeatable:true, fields: [{key:"title",label:"Job title"},{key:"organization",label:"Company"},{key:"start",label:"Start date",type:"month"},{key:"end",label:"End date",type:"month"},{key:"location",label:"Location"},{key:"description",label:"Responsibilities and achievements",help:"Start with action verbs and include measurable results where possible.",multiline:true,polish:true,placeholder:"Add one bullet per line"}] },
  education: { title: "Education", singular: "qualification", repeatable:true, fields: [{key:"title",label:"Degree / qualification"},{key:"organization",label:"Institution"},{key:"start",label:"Start date",type:"month"},{key:"end",label:"End date",type:"month"},{key:"description",label:"Details",multiline:true,polish:true,help:"Mention relevant coursework, academic achievements or research."}] },
  skills: { title: "Skills", singular: "skills", fields: [{key:"description",label:"Skills",placeholder:"React, TypeScript, CSS",multiline:true}] },
  projects: { title:"Projects",singular:"project",repeatable:true,fields:[{key:"title",label:"Project name"},{key:"url",label:"Project link",type:"url"},{key:"description",label:"Description",multiline:true,polish:true,help:"Explain the project’s purpose, your contribution and its outcome."}] },
  certifications: { title:"Certifications",singular:"certification",repeatable:true,fields:[{key:"title",label:"Certification"},{key:"organization",label:"Issuer"},{key:"start",label:"Issue date",type:"month"},{key:"url",label:"Credential link",type:"url"}] },
  links: { title:"Links & Presence",singular:"link",repeatable:true,fields:[{key:"title",label:"Label",help:"Use a short label such as Portfolio, LinkedIn or GitHub."},{key:"url",label:"URL",type:"url"}] },
  preferences: {title:"Career Preferences",singular:"career preferences",fields:[{key:"description",label:"Career objective",help:"Describe the type of role and contribution you are aiming for.",multiline:true,polish:true}]},
  languages: {title:"Languages",singular:"language",repeatable:true,fields:[{key:"title",label:"Language"},{key:"description",label:"Proficiency",help:"Use a level you can confidently demonstrate, such as conversational or fluent."}]},
  awards: {title:"Awards & Honors",singular:"award",repeatable:true,fields:[{key:"title",label:"Award"},{key:"organization",label:"Organization"},{key:"start",label:"Date",type:"month"},{key:"description",label:"Details",multiline:true,polish:true,help:"Explain what the recognition was awarded for and why it matters."}]},
  volunteer: {title:"Volunteer Experience",singular:"entry",repeatable:true,fields:[{key:"title",label:"Role"},{key:"organization",label:"Organization"},{key:"start",label:"Start date",type:"month"},{key:"end",label:"End date",type:"month"},{key:"description",label:"Details",multiline:true,polish:true,help:"Describe your contribution and its impact on the community."}]},
  custom: {title:"Custom Section",singular:"entry",repeatable:true,fields:[{key:"title",label:"Title"},{key:"description",label:"Details",multiline:true,polish:true,help:"Include details relevant to the position you are applying for."}]},
};
export const createId = () => crypto.randomUUID();
export const record = (values: Record<string,string> = {}, id = createId()): ResumeRecord => ({id,values});
export const makeSection = (kind: SectionKind, records: ResumeRecord[] = [], visible = true): ResumeSection => ({id:kind === "custom" ? createId() : kind,kind,title:definitions[kind].title,visible,records:records.length ? records : [record()]});
export const recordHasContent = (item: ResumeRecord) => Object.values(item.values).some(value => value.trim());
export const sectionHasContent = (section: ResumeSection) => section.kind==="skills"&&section.skillCategories ? section.skillCategories.some(c=>c.skills.length>0) : section.records.some(recordHasContent);
export const cloneSections = (sections: ResumeSection[]) => sections.map(s=>({...s,records:s.records.map(r=>({...r,values:{...r.values}})),...(s.skillCategories?{skillCategories:s.skillCategories.map(c=>({...c,skills:c.skills.map(skill=>({...skill}))}))}:{})}));

const personal = {name:"Alex Morgan",headline:"Frontend Developer",email:"alex@example.com",phone:"+91 90000 00000",location:"Bengaluru, India",website:""};
const summary = "Frontend developer with 4+ years of experience building scalable web applications. Skilled in React, TypeScript, and creating accessible interfaces with a focus on performance and user experience.";
const experiences=[
  record({title:"Frontend Developer",organization:"Northstar Labs",start:"2022-09",end:"",location:"Bengaluru, India",description:"Built reusable React components for customer-facing products.\nImproved application performance by 30%.\nCollaborated with designers and backend engineers."},"exp-northstar"),
  record({title:"Junior Software Developer",organization:"Vertex Labs",start:"2021-06",end:"2022-08",location:"Bengaluru, India",description:"Developed responsive interfaces and resolved UI defects.\nMaintained shared components and documented frontend patterns."},"exp-vertex"),
  record({title:"Software Engineer Intern",organization:"Cloud Technologies",start:"2021-01",end:"2021-05",location:"Remote",description:"Supported development and testing of internal web tools."},"exp-cloud"),
];
const education = record({title:"B.E. Computer Science",organization:"Example Institute of Technology",start:"2017-07",end:"2021-05",description:""},"edu-1");
const skills = record({description:"React, TypeScript, Next.js, JavaScript, Tailwind CSS, Git, REST APIs"},"skills-1");
const projects = record({title:"Career Dashboard",url:"",description:"Built a responsive dashboard for tracking career goals and professional activities."},"project-1");
const cert = record({title:"Frontend Development",organization:"Example Learning Academy",start:"2024-07",url:""},"cert-1");
export const sampleLibrary = (): ResumeSection[] => [makeSection("personal",[record(personal,"person-1")]),makeSection("summary",[record({description:summary},"summary-1")]),makeSection("experience",experiences),makeSection("education",[education]),makeSection("skills",[skills]),makeSection("projects",[projects]),makeSection("certifications",[cert]),makeSection("links",[record({title:"Portfolio",url:"https://example.com"},"link-1")]),makeSection("preferences",[record({description:"Interested in product-focused frontend roles."},"pref-1")],false)];
export function initialProfiles(): CareerProfile[] {
 const source=sampleLibrary();
 return [{id:"frontend",name:"Frontend Developer",sections:cloneSections(source)},{id:"design",name:"UI/UX Designer",sections:source.filter(s=>s.kind==="personal").map(s=>({...s,records:[record({...personal,headline:"UI/UX Designer"},"designer-person")] }))}];
}
export function initialDocument(): ResumeDocument {
 const sections=sampleLibrary().map(s=>s.kind==="experience"?{...s,records:s.records.slice(0,2)}:s.kind==="projects"||s.kind==="certifications"||s.kind==="links"?{...s,visible:false,records:[record()]}:s);
 return {title:"Frontend Developer Resume",sections,settings:{template:"modern",font:"Arial",fontSize:10.5,headingSize:12,lineHeight:1.35,sectionSpacing:14,margin:42,dateFormat:"short",bullet:"disc",accent:"#044635"}};
}
export function formatDate(value:string, format:ResumeDocument["settings"]["dateFormat"]):string {
 if(!/^\d{4}-\d{2}$/.test(value))return value;
 const [year,month]=value.split("-");
 if(format==="numeric")return `${month}/${year}`;
 const date=new Date(Number(year),Number(month)-1,1);
 return date.toLocaleDateString("en-US",{month:format==="long"?"long":"short",year:"numeric"});
}
export function dateRange(values:Record<string,string>, settings:ResumeDocument["settings"], kind:SectionKind, current?:boolean) {
 const start=formatDate(values.start||"",settings.dateFormat),end=formatDate(values.end||"",settings.dateFormat);
 if(!start&&!end)return "";
 if(kind==="certifications"||kind==="awards")return start||end;
 return [start,end||((kind==="experience"||kind==="volunteer")&&start&&current!==false?"Present":"")].filter(Boolean).join(" – ");
}
