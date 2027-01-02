import { formatDate, localDate, needsFollowUp } from "../job-applications/application-data";
import type { JobApplication } from "../job-applications/application.types";
import type { ChatTopic, Reply } from "./page-chat";

const preview: Reply = { text: "This is a design preview, so I can only answer the suggested questions for now." };
const daysSince = (date: string) => Math.floor((Date.parse(localDate() + "T00:00:00") - Date.parse(date + "T00:00:00")) / 86400000);
const inDays = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return localDate(date); };
const closed = (job: JobApplication) => ["rejected", "withdrawn", "accepted"].includes(job.status);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const when = (date: string) => { const d = -daysSince(date); return d < 0 ? `${plural(-d, "day", "days")} late` : d === 0 ? "Today" : d === 1 ? "Tomorrow" : formatDate(date); };
const row = (job: JobApplication, note: string) => ({ id: job.id, label: `${job.title}, ${job.company}`, note });

/** All applications: answers come from the saved list, so they change with it. */
export function listTopic(items: JobApplication[]): ChatTopic {
  const due = items.filter(j => needsFollowUp(j)).sort((a, b) => a.followUp.localeCompare(b.followUp));
  const quiet = items.filter(j => j.status === "applied" && !j.followUp && daysSince(j.appliedDate) >= 7).sort((a, b) => a.appliedDate.localeCompare(b.appliedDate));
  const offers = items.filter(j => j.status === "offer");
  return {
    title: plural(items.length, "application", "applications"), noun: "applications", heading: "What should we look at?", reading: "Reading your applications",
    suggestions: [
      { question: "Who should I follow up with?", note: `${due.length} due soon` },
      { question: "Which applications are quiet?", note: "No update for a week or more" },
      { question: "Show my offers", note: plural(offers.length, "offer", "offers") },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/quiet|no (update|reply)/.test(q)) return quiet.length ? { text: `${plural(quiet.length, "application has", "applications have")} had no update for a week or more.${quiet.length > 3 ? " These have waited longest:" : ""}`, jobs: quiet.slice(0, 3).map(j => row(j, `Applied ${daysSince(j.appliedDate)} days ago`)) } : { text: "None of your applications have been quiet for a week." };
      if (/follow/.test(q)) return due.length ? { text: "Start with the first one. These follow-ups are due soon:", jobs: due.slice(0, 3).map(j => row(j, when(j.followUp))) } : { text: "You have no follow-ups due in the next three days." };
      if (/offer/.test(q)) return offers.length ? { text: `You have ${plural(offers.length, "offer", "offers")}:`, jobs: offers.slice(0, 3).map(j => row(j, [j.location, j.workMode].filter(Boolean).join(", "))) } : { text: "You have no offers saved yet." };
      return preview;
    },
  };
}

// What to prepare for each skill. Only skills named in the job description are used.
const skills: [RegExp, string][] = [
  [/react/i, "React: how you split a screen into components"],
  [/next\.?js/i, "Next.js: when to render on the server"],
  [/javascript/i, "JavaScript: async code and closures"],
  [/accessib/i, "Accessibility: keyboard use and screen readers"],
  [/performance/i, "Performance: how you find and fix a slow page"],
  [/rest api/i, "REST APIs: loading and error states"],
  [/design system|component library|ui systems/i, "Design systems: how you change a shared component safely"],
  [/responsive/i, "Responsive layouts: how you plan for small screens"],
  [/reusable/i, "Reusable components: one you built and who used it"],
];

export function jobTopic(job: JobApplication): ChatTopic {
  const hello = !job.contact || /^hiring team$/i.test(job.contact) ? "Hello," : `Hi ${job.contact.split(" ")[0]},`;
  const after = inDays(3);
  return {
    title: `${job.title}, ${job.company}`, noun: "job", heading: "How can I help with this job?", reading: "Reading this job",
    suggestions: [
      { question: "Write a follow-up message", note: job.contact ? `To ${job.contact}` : "To the hiring team" },
      { question: "What should I prepare?", note: "From the job description" },
      { question: "Remind me in 3 days", note: formatDate(after) },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (closed(job) && /remind|follow|message/.test(q)) return { text: "This application is closed, so there is nothing to follow up on." };
      if (/remind/.test(q)) return job.followUp === after ? { text: `Your follow-up is already set for ${formatDate(after)}.` } : { text: `I can ${job.followUp ? "move" : "set"} your follow-up for ${job.company}.`, followUp: { before: job.followUp, after } };
      if (/message|follow|write/.test(q)) return {
        text: job.contactEmail ? `Here's a short message for ${job.contactEmail}.` : "Here's a short message. You haven't saved an email for this job yet.",
        letter: job.status === "offer" ? `${hello}\n\nThank you for the ${job.title} offer. I'm reading it carefully. When do you need my answer?\n\nThanks,\nAlex Morgan`
          : `${hello}\n\nI applied for the ${job.title} role at ${job.company} on ${formatDate(job.appliedDate)}. I'm still very interested. Is there any update on the next step?\n\nThanks,\nAlex Morgan`,
      };
      if (/prepare|interview|study/.test(q)) {
        const points = skills.filter(([skill]) => skill.test(job.description)).slice(0, 4).map(([, tip]) => tip);
        return points.length ? { text: "The job description names these, so prepare an example for each:", points } : { text: "The saved job description doesn't name any skills. Paste the full description into this application, then ask me again." };
      }
      return preview;
    },
  };
}
