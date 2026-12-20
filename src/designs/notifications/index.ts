import type { DesignModule } from "../types";
import { ToastShowcasePage, DarkToastShowcasePage } from "./pages/ToastShowcasePage";
import { GlowToastShowcasePage } from "./pages/GlowToastShowcasePage";
import { AuroraToastShowcasePage } from "./pages/AuroraToastShowcasePage";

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
        { id: "c", title: "Variant C — Ivory glow", component: GlowToastShowcasePage },
        { id: "d", title: "Variant D — Aurora glass", component: AuroraToastShowcasePage },
      ],
    },
  ],
};
