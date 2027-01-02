import type { Chat, ResponseBlock } from "../ask-ai/ask-data";
import type { ResumeDocument, SectionKind } from "../resume-studio/resume.types";

export type Edit = { before: string; after: string; why: string };
export type Reply = { text: string; edit?: Edit; points?: string[]; letter?: string; followUp?: { before: string; after: string }; rows?: Row[]; /** Steps that move to other days. */ move?: { before: string; after: string[] }; /** A new resume, copied from another one. */ copy?: { name: string; sourceId: string; source: string } };
/** A line the user can press: a job, a resume, an email or a step. */
export type Row = { id: string; label: string; note: string };
/** The answer to a question that has no sample answer. */
export const preview: Reply = { text: "This is a design preview, so I can only answer the suggested questions for now." };
/** What a page tells its chat: what it is looking at, what to suggest and how to answer. */
export type ChatTopic = { title: string; noun: string; heading: string; reading: string; suggestions: { question: string; note: string }[]; replyTo: (question: string) => Reply };
export type ChatMessage = { id: number; question: string; reply?: Reply; fromAsk?: boolean };

const suggestions = ["Make my first bullet stronger", "Shorten my summary", "What is missing from my resume?"];

// Sample rewrites. Each one uses only facts that are already in the sample resume.
const bullet: Edit = {
  before: "Built reusable React components for customer-facing products.",
  after: "Built reusable, accessible React and TypeScript components for customer-facing products.",
  why: "It adds two skills that are already in your summary.",
};
const summary: Edit = {
  before: "Frontend developer with 4+ years of experience building scalable web applications. Skilled in React, TypeScript, and creating accessible interfaces with a focus on performance and user experience.",
  after: "Frontend developer with 4+ years of experience building fast, accessible web applications in React and TypeScript.",
  why: "It keeps your experience and main skills, in one sentence.",
};
const optional: [SectionKind, string][] = [
  ["projects", "Projects: your Career Dashboard project"],
  ["certifications", "Certifications: your Frontend Development certificate"],
  ["links", "Links: your portfolio"],
];

function replyTo(question: string, doc: ResumeDocument): Reply {
  const q = question.toLowerCase();
  if (/bullet|stronger/.test(q)) return { text: "Here's a stronger first bullet for Northstar Labs.", edit: bullet };
  if (/summary|shorte/.test(q)) return { text: "Here's a shorter summary.", edit: summary };
  if (/missing|add/.test(q)) {
    const points = optional.filter(([kind]) => !doc.sections.some(s => s.kind === kind && s.visible)).map(([, label]) => label);
    return points.length ? { text: "These are in your career profile, but not in this resume:", points } : { text: "Your projects, certifications and links are all turned on in this resume." };
  }
  return preview;
}

export const resumeTopic = (doc: ResumeDocument): ChatTopic => ({
  title: doc.title, noun: "resume", heading: "What should we improve?", reading: "Reading your resume",
  suggestions: suggestions.map(question => ({ question, note: suggestionNote(question, doc) })),
  replyTo: question => replyTo(question, doc),
});

/** The line under each suggestion: what it would work on. */
function suggestionNote(question: string, doc: ResumeDocument) {
  const first = (kind: SectionKind) => doc.sections.find(s => s.kind === kind)?.records[0]?.values;
  if (question === suggestions[0]) { const job = first("experience"); return [job?.title, job?.organization].filter(Boolean).join(", "); }
  if (question === suggestions[1]) return `${(first("summary")?.description ?? "").split(/\s+/).filter(Boolean).length} words now`;
  return "Checked against your career profile";
}

export const resumeHas = (doc: ResumeDocument, text: string) => doc.sections.some(s => s.records.some(r => r.values.description?.includes(text)));

/** The same answer as text, for Ask ResKit. Buttons that change the page stay on the page. */
function replyBlocks({ text, edit, points, letter, rows, followUp, move, copy }: Reply): ResponseBlock[] {
  const items = [...(points ?? []), ...(rows ?? []).map(({ label, note }) => `${label}: ${note}`), ...(edit ? [`Now: ${edit.before}`, `New: ${edit.after}`] : []), ...(followUp ? [`Follow-up: ${followUp.after}`] : []), ...(move?.after ?? []), ...(copy ? [`New resume: ${copy.name}`, `Copied from: ${copy.source}`] : [])];
  return [{ kind: "paragraph", text }, ...(items.length ? [{ kind: "list" as const, items }] : []), ...(letter ? letter.split("\n\n").map(part => ({ kind: "paragraph" as const, text: part })) : [])];
}
/** The page conversation as an Ask ResKit chat. */
export function askChat(messages: ChatMessage[]): Chat {
  const id = crypto.randomUUID();
  return { id, title: messages[0].question, updatedAt: Date.now(), messages: messages.flatMap(({ id: at, question, reply }) => [
    { id: `${id}-${at}-q`, role: "user" as const, text: question },
    { id: `${id}-${at}-a`, role: "assistant" as const, text: "", state: "done" as const, blocks: reply ? replyBlocks(reply) : [], answer: { kind: "general" as const, used: [] } },
  ]) };
}
