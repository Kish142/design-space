import { createElement } from "react";
import type { DesignModule, DesignPage } from "../types";
import { AskToPagesPage } from "../page-ai/pages/AskToPages";
import { AskResKitPage } from "./pages/AskResKitPage";
import type { AskStart } from "./pages/AskResKitPage";

// One page per case, so each can be revised and get more variants on its own.
// `wash` marks the pages already moved to the chosen Home look.
const page = (id: string, title: string, start?: AskStart, wash?: boolean): DesignPage =>
  ({ id, title, variants: [{ id: "a", title: "Design A", component: () => createElement(AskResKitPage, { start, wash }) }] });

// Answer pages with a second header colour. Resume rewrite has no header box. Scam check and Error keep their own colours, because those carry a meaning.
const answerPage = (id: string, title: string, start: AskStart): DesignPage => {
  const first = page(id, title, start, true);
  return { ...first, defaultVariant: "a", variants: [...first.variants!, { id: "b", title: "Design B · Purple header", component: () => createElement(AskResKitPage, { start, wash: true, header: "purple" }) }] };
};

const washPage = (id: string, title: string, start?: AskStart) => page(id, title, start, true);
/** A page with one more variant, where an answer leads to the page it is about. */
const sends = (make: (id: string, title: string, start: AskStart) => DesignPage, id: string, title: string, start?: AskStart): DesignPage => {
  const first = make(id, title, start as AskStart);
  return { ...first, defaultVariant: "a", variants: [...first.variants!, { id: "page", title: "Continue on the page", component: () => createElement(AskToPagesPage, { start }) }] };
};

export const askResKit: DesignModule = {
  id: "ask-reskit",
  title: "Ask ResKit",
  pages: [
    sends(washPage, "overview", "Home"),
    page("new-user", "Home, new user", { newUser: true }, true),
    page("chats", "Chats and search", { panel: "chats" }, true),
    page("projects", "Projects", { panel: "projects" }, true),
    page("library", "Library", { panel: "library" }, true),
    page("knowledge", "What ResKit AI knows", { panel: "knows" }, true),
    sends(answerPage, "job-fit", "Job fit", { ask: ["Am I a good fit for the Northstar Labs job?"] }),
    sends(answerPage, "resume-review", "Resume review", { ask: ["Review my resume", "Use my Full Stack Resume"] }),
    sends(washPage, "resume-rewrite", "Resume rewrite", { ask: ["Make my first bullet stronger"] }),
    answerPage("resume-handoff", "Send to Resume Studio", { ask: ["Customize my resume for Northstar Labs. Focus on performance and keep it to one page."] }),
    sends(answerPage, "interview-prep", "Interview prep", { ask: ["What should I prepare for my Northstar Labs interview?"] }),
    sends(answerPage, "practice-mistake", "Practice mistake", { ask: ["Explain the accessibility question I got wrong"] }),
    sends(answerPage, "compare-offers", "Compare offers", { ask: ["Compare my offers from Scale Products and Silverleaf Labs"] }),
    sends(answerPage, "follow-up", "Follow-up message", { ask: ["Should I follow up with Cobalt Studio?"] }),
    page("scam-check", "Scam check", { ask: ["Is this real? \"Congratulations! You are selected at Northwind Tech. Pay ₹2,500 for laptop registration. Contact northwind.hr2026@gmail.com.\""] }, true),
    answerPage("memory", "Memory", { ask: ["I can't relocate, my parents are in Chennai."] }),
    answerPage("career-direction", "Career direction", { ask: ["What should I do next in my career?"] }),
    answerPage("learning", "Learning a topic", { ask: ["Teach me closures step by step"] }),
    page("id-warning", "ID document warning", { file: "Aadhaar card.jpg" }),
    page("error", "Error and retry", { ask: ["Teach me closures step by step"], fail: 2 }, true),
  ],
};
