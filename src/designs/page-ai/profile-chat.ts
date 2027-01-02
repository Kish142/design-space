import type { JobApplication } from "../job-applications/application.types";
import type { ProfileAssistantApi } from "../my-profile/pages/MyProfilePage";
import { plural } from "./job-chat";
import { preview } from "./page-chat";
import type { ChatTopic, Edit, Row } from "./page-chat";

// Sample rewrite. It uses only facts that the Professional Overview already shows.
const summary: Edit = {
  before: "Frontend developer experienced in building scalable, accessible and user-friendly web applications using modern frontend technologies.",
  after: "Frontend Developer at Northstar Labs with 4.5 years of experience building scalable, accessible and user-friendly web applications.",
  why: "It adds your company and your 4.5 years of experience.",
};

const stages: JobApplication["status"][] = ["offer", "interviewing", "shortlisted", "applied"];
const list = (items: string[]) => items.join(" or ");

/** Open applications with a work mode and a place the user chose. Remote jobs have no place. */
function matches({ modes, locations }: ProfileAssistantApi, jobs: JobApplication[]) {
  return jobs.filter(job => stages.includes(job.status) && modes.includes(job.workMode) && (job.workMode === "Remote" || locations.includes(job.location)))
    .sort((a, b) => stages.indexOf(a.status) - stages.indexOf(b.status));
}
const jobRow = (job: JobApplication): Row => ({ id: job.id, label: `${job.title}, ${job.company}`, note: [job.location, job.workMode].filter(Boolean).join(", ") });

export const isSection = (api: ProfileAssistantApi, id: string) => api.sections.some(section => section.id === id);

export function profileTopic(api: ProfileAssistantApi, jobs: JobApplication[]): ChatTopic {
  const empty = api.sections.filter(({ count }) => !count);
  const known = api.summary === summary.before || api.summary === summary.after;
  return {
    title: "My Profile", noun: "profile", heading: "What should we improve?", reading: "Reading your profile",
    suggestions: [
      { question: "Make my summary stronger", note: "Professional Summary" },
      { question: "What is missing from my profile?", note: empty.length ? plural(empty.length, "section is empty", "sections are empty") : "Every section is filled" },
      { question: "Which applications match my preferences?", note: "Work mode and location" },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/summary/.test(q)) return known ? { text: "Here's a stronger summary.", edit: summary } : { text: "You have written your own summary. This design preview can only rewrite the sample one." };
      if (/missing|empty|complete/.test(q)) return empty.length
        ? { text: `${plural(empty.length, "section is", "sections are")} empty. Your resumes can use what you add here.`, rows: empty.map(({ id, label }) => ({ id, label, note: "Nothing added yet" })) }
        : { text: "Nothing. Every section of your Career Library has something in it." };
      if (/match|preference|application/.test(q)) {
        if (!api.modes.length) return { text: "You have not chosen a work mode yet. Add it to your Career Preferences, then ask me again." };
        const found = matches(api, jobs);
        return found.length ? { text: `${plural(found.length, "open application matches", "open applications match")} your preferences: ${list(api.modes)}, in a place you chose.${found.length > 3 ? " These are furthest along:" : ""}`, rows: found.slice(0, 3).map(jobRow) }
          : { text: "None of your open applications match your work mode and locations." };
      }
      return preview;
    },
  };
}
