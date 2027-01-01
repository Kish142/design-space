import { createElement } from "react";
import type { DesignModule } from "../types";
import { PageAssistantDemo } from "./pages/PageAssistantDemo";
import type { Stage } from "./pages/PageAssistantDemo";

const variant = (id: string, title: string, stage: Stage) => ({ id, title, component: () => createElement(PageAssistantDemo, { key: stage, stage }) });

// A chat on the page itself, which already knows that page. Ask ResKit stays the overall assistant.
export const pageAI: DesignModule = {
  id: "page-ai",
  title: "Page AI chat",
  pages: [
    { id: "resume-studio", title: "Resume Builder chat", defaultVariant: "a", variants: [
      variant("a", "A · Chat button", "button"),
      variant("b", "B · Chat open", "open"),
      variant("c", "C · Thinking", "thinking"),
      variant("d", "D · Answer", "answer"),
      variant("e", "E · Continued from Ask ResKit", "continued"),
    ] },
    { id: "ask-ai-handoff", title: "Ask ResKit to page chat", variants: [variant("a", "A · Answer, then offer the page", "ask")] },
  ],
};
