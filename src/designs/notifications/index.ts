import type { DesignModule } from "../types";
import { ToastShowcasePage, DarkToastShowcasePage } from "./pages/ToastShowcasePage";

export const notifications: DesignModule = {
  id: "notifications",
  title: "Notifications",
  pages: [
    {
      id: "toasts",
      title: "Toast Notifications",
      defaultVariant: "a",
      variants: [
        { id: "a", title: "Variant A — Light", component: ToastShowcasePage },
        { id: "b", title: "Variant B — Dark", component: DarkToastShowcasePage },
      ],
    },
  ],
};
