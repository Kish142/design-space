import { createElement } from "react";
import type { ComponentProps } from "react";
import type { DesignModule } from "../types";
import { InboxChatPage } from "../page-ai/pages/InboxChat";
import { MailPage } from "./pages/MailPage";

const view = (id: string, title: string, props: ComponentProps<typeof MailPage>) =>
  ({ id, title, component: () => createElement(MailPage, props) });

export const careerInbox: DesignModule = {
  id: "career-inbox",
  title: "Career Inbox",
  pages: [
    {
      id: "overview",
      title: "Inbox",
      variants: [
        view("interview", "Interview", { open: "northstar" }),
        view("shortlisted", "Shortlisted", { open: "vertex" }),
        view("assessment", "Assessment", { open: "harbor" }),
        view("offer", "Offer", { open: "atlas" }),
        view("confirmation", "Confirmation", { open: "cloudline" }),
        view("rejection", "Rejection", { open: "innova" }),
        view("one-inbox", "One inbox", { only: "gmail" }),
        { id: "ai-chat", title: "AI chat", component: InboxChatPage },
      ],
    },
    {
      id: "connect",
      title: "Connect mail",
      variants: [
        view("choose", "Choose an inbox", { start: "connect" }),
        view("looking", "Looking for job mail", { start: "connect", connecting: "gmail" }),
        view("ready", "Ready", { start: "connect", connecting: "gmail", found: true }),
      ],
    },
    {
      id: "new-job",
      title: "New job",
      variants: [
        view("not-saved", "Not saved", { open: "meridian" }),
        view("confirm", "Did you apply?", { open: "meridian", asking: true }),
        view("saved", "Saved", { open: "meridian", outcome: { settled: "Saved" } }),
        view("not-interested", "Not interested", { open: "meridian", outcome: { settled: "Dismissed" } }),
      ],
    },
    {
      id: "unclear-match",
      title: "Unclear match",
      variants: [
        view("choose", "Choose the job", { open: "orbit" }),
        view("linked", "Linked", { open: "orbit", outcome: { settled: "Matched to Operations Coordinator" } }),
        view("not-linked", "Not linked", { open: "orbit", outcome: { settled: "Not linked" } }),
      ],
    },
    {
      id: "status-update",
      title: "Status update",
      variants: [
        view("automated", "Automated", { open: "northstar" }),
        view("undone", "Undone", { open: "northstar", outcome: { stage: "shortlisted", undone: true } }),
        view("changed", "Changed", { open: "northstar", outcome: { stage: "offer" } }),
      ],
    },
    {
      id: "reply",
      title: "AI reply",
      variants: [
        view("review", "Review the draft", { open: "northstar", replying: true }),
        view("missing", "Missing detail", { open: "orbit", outcome: { settled: "Matched to Operations Coordinator" }, replying: true }),
        view("sent", "Sent", { open: "northstar", outcome: { sent: true } }),
      ],
    },
    { id: "settings", title: "Mail settings", component: () => createElement(MailPage, { start: "settings" }) },
  ],
};
