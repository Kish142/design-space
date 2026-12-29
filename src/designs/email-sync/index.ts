import { createElement } from "react";
import type { DesignModule } from "../types";
import { EmailSyncPage } from "./pages/EmailSyncPage";

export const emailSync: DesignModule = {
  id: "email-sync",
  title: "Email Sync",
  pages: [
    { id: "connect", title: "Connect email", component: () => createElement(EmailSyncPage, { view: "connect" }) },
    { id: "connected", title: "Connected accounts", component: () => createElement(EmailSyncPage, { view: "connected" }) },
    { id: "application-emails", title: "Application emails", component: () => createElement(EmailSyncPage, { view: "feed" }) },
    { id: "reply", title: "AI reply draft", component: () => createElement(EmailSyncPage, { view: "reply" }) },
    { id: "review", title: "Email review", component: () => createElement(EmailSyncPage, { view: "review" }) },
  ],
};
