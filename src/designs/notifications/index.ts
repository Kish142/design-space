import type { DesignModule } from "../types";
import { ToastShowcasePage } from "./pages/ToastShowcasePage";

export const notifications: DesignModule = {
  id: "notifications",
  title: "Notifications",
  pages: [
    { id: "toasts", title: "Toast Notifications", component: ToastShowcasePage },
  ],
};
