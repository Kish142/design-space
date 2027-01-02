import type { JobApplication } from "../job-applications/application.types";
import type { ResumesAssistantApi } from "../resume-studio/pages/ResumeStudioOverviewPage";
import { sectionHasContent } from "../resume-studio/resume-data";
import type { ResumeDocument, SectionKind } from "../resume-studio/resume.types";
import { jobSkills, plural } from "./job-chat";
import { preview } from "./page-chat";
import type { ChatTopic } from "./page-chat";

type Entry = ResumesAssistantApi["entries"][number];

const needed: [SectionKind, string][] = [["summary", "summary"], ["experience", "experience"], ["education", "education"], ["skills", "skills"]];
const missing = (doc: ResumeDocument) => needed.filter(([kind]) => !doc.sections.some(section => section.kind === kind && section.visible && sectionHasContent(section))).map(([, label]) => label);

/** "React: how you split…" is a tip. The part before the colon is the skill. */
const skillName = (tip: string) => tip.split(":")[0];
function textOf(doc: ResumeDocument) {
  return doc.sections.filter(({ visible }) => visible).flatMap(section => [...section.records.flatMap(({ values }) => Object.values(values)), ...(section.skillCategories ?? []).flatMap(({ skills }) => skills.map(({ name }) => name))]).join("\n");
}
/** Resumes that mention the most of what the job asks for come first. */
function ranked(entries: Entry[], job: JobApplication) {
  const asked = jobSkills.filter(([skill]) => skill.test(job.description));
  return { asked: asked.map(([, tip]) => skillName(tip)), resumes: entries.map(({ profile, entry }) => {
    const text = textOf(entry.document);
    return { profile, found: asked.filter(([skill]) => skill.test(text)).map(([, tip]) => skillName(tip)) };
  }).sort((a, b) => b.found.length - a.found.length) };
}

export const resumeNameFor = (job: JobApplication) => `${job.title}, ${job.company}`;

/** `job` is the interview to get ready for. */
export function resumesTopic({ entries }: ResumesAssistantApi, job?: JobApplication): ChatTopic {
  const open = entries.filter(({ entry }) => entry.status === "draft").map(({ profile, entry }) => ({ profile, gaps: missing(entry.document) })).sort((a, b) => a.gaps.length - b.gaps.length);
  const fit = job && ranked(entries, job);
  return {
    title: plural(entries.length, "career profile", "career profiles"), noun: "resumes", heading: "What should we work on?", reading: "Reading your resumes",
    suggestions: [
      { question: "Which resume should I finish first?", note: plural(open.length, "draft", "drafts") },
      ...(job && entries.length ? [
        { question: `Which resume fits ${job.company}?`, note: job.title },
        { question: `Start a resume for ${job.company}`, note: "A copy of the one that fits best" },
      ] : []),
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/finish|draft|first/.test(q)) return open.length
        ? { text: "Start with the first one. It has the least left to do.", rows: open.slice(0, 3).map(({ profile, gaps }) => ({ id: profile.id, label: profile.name, note: gaps.length ? `No ${gaps.join(", ").replace(/, (\w+)$/, " or $1")} yet` : "All main sections are filled" })) }
        : { text: entries.length ? "All your resumes are marked as ready." : "You have no resumes yet. Create a career profile first." };
      if (!job || !fit || !entries.length) return preview;
      const [best] = fit.resumes;
      if (/start|create|copy|new/.test(q)) return { text: `I can copy your ${best.profile.name} resume for this job. The original stays as it is.`, copy: { name: resumeNameFor(job), sourceId: best.profile.id, source: best.profile.name } };
      if (/fit|best|match|which/.test(q)) return fit.asked.length
        ? { text: best.found.length ? `Use ${best.profile.name}. The job asks for ${fit.asked.join(", ")}.` : `None of your resumes mention what the job asks for: ${fit.asked.join(", ")}.`, rows: fit.resumes.slice(0, 3).map(({ profile, found }) => ({ id: profile.id, label: profile.name, note: found.length ? `Mentions ${found.length} of ${fit.asked.length}: ${found.join(", ")}` : "Mentions none of them" })) }
        : { text: "The saved job description doesn't name any skills, so I can't compare your resumes for it." };
      return preview;
    },
  };
}
