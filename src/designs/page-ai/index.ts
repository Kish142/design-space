import { createElement } from "react";
import type { DesignModule } from "../types";
import { PageAssistantDemo } from "./pages/PageAssistantDemo";
import type { Stage } from "./pages/PageAssistantDemo";
import type { ChatLook } from "./pages/PageChat";

const variant = (id: string, title: string, stage: Stage) => ({ id, title, component: () => createElement(PageAssistantDemo, { key: stage, stage }) });

const final = (id: string, title: string, stage: Stage) => ({ id, title, component: () => createElement(PageAssistantDemo, { key: stage, stage, look: "final" }) });
const look = (id: string, title: string, name: ChatLook) => ({ id, title, component: () => createElement(PageAssistantDemo, { key: name, stage: "open", look: name }) });

// A chat on the page itself, which already knows that page. Ask ResKit stays the overall assistant.
export const pageAI: DesignModule = {
  id: "page-ai",
  title: "Page AI chat",
  pages: [
    { id: "resume-studio-final", title: "Resume Builder chat, chosen design", defaultVariant: "a", variants: [
      final("a", "A · Chat button", "button"),
      final("b", "B · Chat open", "open"),
      final("c", "C · Thinking", "thinking"),
      final("d", "D · Answer", "answer"),
      final("e", "E · Continued from Ask ResKit", "continued"),
    ] },
    { id: "resume-studio", title: "Resume Builder chat, first version", defaultVariant: "a", variants: [
      variant("a", "A · Chat button", "button"),
      variant("b", "B · Chat open", "open"),
      variant("c", "C · Thinking", "thinking"),
      variant("d", "D · Answer", "answer"),
      variant("e", "E · Continued from Ask ResKit", "continued"),
    ] },
    { id: "resume-studio-looks", title: "Resume Builder chat, new looks", defaultVariant: "a", variants: [
      look("a", "Look 1 · Round button, floating chat", "round"),
      look("b", "Look 2 · Chat beside the preview", "beside"),
      look("c", "Look 3 · Ask bar", "bar"),
    ] },
    { id: "resume-studio-round", title: "Round button chat, redesigns", defaultVariant: "a", variants: [
      look("a", "Design A · Green", "green"),
      look("b", "Design B · Clean", "clean"),
      look("c", "Design C · Soft colour", "wash"),
      look("d", "Design D · Compact", "compact"),
    ] },
    { id: "ask-ai-handoff", title: "Ask ResKit to page chat", variants: [variant("a", "A · Answer, then offer the page", "ask")] },
  ],
};
