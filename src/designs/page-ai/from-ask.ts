import { useState } from "react";
import { useLocation } from "react-router";
import type { Answer, AnswerKind } from "../ask-reskit/ask-answers";
import type { ChatStart } from "./pages/PageChat";

/** What Ask ResKit passes to a page: the question its chat starts with, or only that the chat opens. */
export type FromAsk = { fromAsk?: string | true };
export type PageOffer = { title: string; label: string; onClick: () => void };

/** How the page chat starts when the user comes from Ask ResKit. Undefined on a normal visit. */
export function useFromAsk(): { start: ChatStart; ask?: string } | undefined {
  const state = useLocation().state as FromAsk | null;
  const [from] = useState(state?.fromAsk);
  return from ? { start: from === true ? "open" : "continued", ask: from === true ? undefined : from } : undefined;
}

/** One offer for a fixed set of answers. */
export const offerFor = (kinds: AnswerKind[], offer: PageOffer) => (answer: Answer) => (kinds.includes(answer.kind) ? offer : undefined);

type Place = { to: string; title: string; label: string; ask?: string };
const resume = { title: "Keep going next to your resume", label: "Continue in Resume Studio" };
const jobs = { title: "Keep going next to your applications", label: "Continue in Job Applications" };
const practice = { title: "Keep going next to your practice", label: "Continue in Practice Hub" };
const jobPage = (id?: string) => `/designs/job-applications/overview?variant=k${id ? `&application=${encodeURIComponent(id)}` : ""}`;

/** The page an answer belongs to, and the question its chat continues with. Answers with no page stay in Ask ResKit. A customized resume already has its own button to Resume Studio. */
export function placeFor({ kind, job, about, line }: Answer): Place | undefined {
  switch (kind) {
    case "rewrite": return line === "next" ? undefined : { ...resume, to: "/designs/resume-studio/builder?variant=e", ask: "Make my first bullet stronger" };
    case "review": return { ...resume, to: "/designs/resume-studio/builder?variant=e", ask: "What is missing from my resume?" };
    case "fit": return job && { ...jobs, title: "See this job next to your application", to: jobPage(job.id) };
    case "follow-up": return job && !about ? { ...jobs, to: jobPage(job.id), ask: "Write a follow-up message" } : undefined;
    case "compare": return about === "offers" ? { ...jobs, to: jobPage(), ask: "Show my offers" } : undefined;
    case "prepare": return { ...practice, to: "/designs/practice-hub/home-interview-soon?variant=b", ask: "What should I practise first?" };
    case "mistake": return { ...practice, title: "Practise this in your skills", to: "/designs/practice-hub/skills-interview-soon?variant=b", ask: "What do I still get wrong?" };
    default: return undefined;
  }
}
