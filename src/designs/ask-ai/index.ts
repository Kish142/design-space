import { createElement } from "react";
import type { DesignModule } from "../types";
import { AskAiPage } from "./pages/AskAiPage";

const NewChat = () => createElement(AskAiPage, { initial: "new" });
const Conversation = () => createElement(AskAiPage, { initial: "chat" });

export const askAi: DesignModule = {
  id: "ask-ai",
  title: "Ask AI",
  pages: [
    { id: "new", title: "New chat", component: NewChat },
    { id: "chat", title: "Conversation", component: Conversation },
  ],
};
