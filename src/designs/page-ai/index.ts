import { createElement } from "react";
import type { DesignModule } from "../types";
import { PageAssistantDemo } from "./pages/PageAssistantDemo";
import type { Stage } from "./pages/PageAssistantDemo";

const v = (id: string, title: string, stage: Stage) => ({ id, title, component: () => createElement(PageAssistantDemo, { stage }) });

// Page AI: a small assistant on every page that already knows the page. Ask AI stays the overall assistant and hands page questions over.
export const pageAI: DesignModule = {
  id: "page-ai",
  title: "Page AI assistant",
  pages: [
    {
      id: "resume-studio",
      title: "Resume Studio assistant",
      defaultVariant: "a",
      variants: [
        v("a", "Variant A · Launcher", "launcher"),
        v("b", "Variant B · Panel open", "panel"),
        v("c", "Variant C · Thinking", "thinking"),
        v("d", "Variant D · Answer with Apply", "answer"),
      ],
    },
    {
      id: "ask-ai-handoff",
      title: "Ask AI answer, then offer the page",
      defaultVariant: "a",
      variants: [v("a", "Variant A · Continue in Resume Studio", "handoff")],
    },
  ],
};
