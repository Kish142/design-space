import { createElement } from "react";
import type { DesignModule } from "../types";
import { EmailSyncPage } from "./pages/EmailSyncPage";
import { GmailConnect } from "./pages/GmailConnect";

export const emailSync: DesignModule = {
  id: "email-sync",
  title: "Email Sync",
  pages: [
    {
      id: "connect",
      title: "Connect email",
      defaultVariant: "gmail",
      variants: [
        { id: "gmail", title: "G2 · Gmail", component: GmailConnect },
        {
          id: "original",
          title: "Original",
          component: () => createElement(EmailSyncPage, { view: "connect" }),
        },
      ],
    },
    {
      id: "initial-sync",
      title: "Initial sync",
      variants: [
        {
          id: "progress",
          title: "A · Syncing",
          component: () => createElement(GmailConnect, { initial: "finding" }),
        },
        {
          id: "ready",
          title: "Ready",
          component: () => createElement(GmailConnect, { initial: "ready" }),
        },
        {
          id: "paused",
          title: "Interrupted",
          component: () => createElement(GmailConnect, { initial: "paused" }),
        },
        {
          id: "empty",
          title: "No matches",
          component: () => createElement(GmailConnect, { initial: "empty" }),
        },
      ],
    },
    {
      id: "connected",
      title: "Connected accounts",
      component: () => createElement(EmailSyncPage, { view: "connected" }),
    },
    {
      id: "application-emails",
      title: "Application emails",
      component: () => createElement(EmailSyncPage, { view: "feed" }),
    },
    {
      id: "reply",
      title: "AI reply draft",
      component: () => createElement(EmailSyncPage, { view: "reply" }),
    },
    {
      id: "review",
      title: "Email review",
      component: () => createElement(EmailSyncPage, { view: "review" }),
    },
  ],
};
