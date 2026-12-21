import type { DesignModule } from "../types";
import { ToastShowcasePage, DarkToastShowcasePage } from "./pages/ToastShowcasePage";
import { GlowToastShowcasePage } from "./pages/GlowToastShowcasePage";
import { AuroraToastShowcasePage } from "./pages/AuroraToastShowcasePage";
import { TrailToastShowcasePage } from "./pages/TrailToastShowcasePage";
import { RingToastShowcasePage } from "./pages/RingToastShowcasePage";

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
        { id: "e", title: "Variant E — Border trail", component: TrailToastShowcasePage },
        { id: "f", title: "Variant F — Ring timer", component: RingToastShowcasePage },
      ],
    },
  ],
};
