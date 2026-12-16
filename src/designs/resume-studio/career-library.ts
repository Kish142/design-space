import { getSavedExperiences } from "../onboarding/pages/professional-background/ProfessionalBackgroundPage";
import { getSavedEducation } from "../onboarding/pages/professional-background/education/EducationSection";
import { sampleCategories } from "../onboarding/pages/professional-background/skills/fixtures";
import { getSavedSkillCategories, hasSavedSkillCategories } from "../onboarding/pages/professional-background/skills/SkillsSection";
import { getSavedAdditionalEntries } from "../onboarding/pages/professional-background/additional/AdditionalSection";
import { cloneSections, initialProfiles, makeSection, record } from "./resume-data";
import type { CareerProfile, ResumeSection } from "./resume.types";
const month = (d:{year:string;month:string}) => d.year && d.month ? `${d.year}-${d.month.padStart(2,"0")}` : "";

export function getCareerProfiles(): CareerProfile[] {
 const profiles = initialProfiles();
 const experience = getSavedExperiences();
 const education = getSavedEducation();
 const skills = getSavedSkillCategories();
 const additional = getSavedAdditionalEntries();
 const library = cloneSections(profiles[0].sections);
 const updates:ResumeSection[]=[];
 if(experience.length) updates.push(makeSection("experience",experience.map(e=>({...record({title:e.job,organization:e.company,start:month(e.start),end:month(e.end),location:e.location,description:[...e.responsibilities.map(r=>r.value),...e.achievements.map(r=>r.value)].filter(Boolean).join("\n")||e.summary},e.id),current:e.current}))));
 if(education.length) updates.push(makeSection("education",education.map(e=>record({title:[e.degree,e.field].filter(Boolean).join(" · "),organization:e.institution,start:month(e.start),end:month(e.end),description:[e.description,e.coursework.length?"Relevant coursework: "+e.coursework.join(", "):""].filter(Boolean).join("\n")},e.id))));
 if(skills.length||hasSavedSkillCategories()) updates.push({...makeSection("skills",[record({description:skills.flatMap(c=>c.skills.map(s=>s.name)).join(", ")},"library-skills")]),skillCategories:skills});
 else {const section=library.find(s=>s.kind==="skills");if(section)section.skillCategories=sampleCategories();}
 const projects=additional.flatMap(e=>e.group==="projects"?[record({title:e.name,url:e.url,description:e.description},e.id)]:[]);
 if(projects.length) updates.push(makeSection("projects",projects));
 const certificates=additional.flatMap(e=>e.group==="certifications"?[record({title:e.name,organization:e.issuer,start:month(e.issue),url:e.url},e.id)]:[]);
 if(certificates.length) updates.push(makeSection("certifications",certificates));
 for(const update of updates){const index=library.findIndex(s=>s.kind===update.kind);if(index>=0)library[index]=update;else library.push(update);}
 return [{...profiles[0],sections:library},profiles[1]];
}
