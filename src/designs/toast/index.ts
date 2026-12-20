import type { DesignModule } from "../types";
import { ToastPage } from "./pages/ToastPage";

export const toast: DesignModule = {
  id: "toast",
  title: "Toast Notifications",
  pages: [{ id: "overview", title: "Toast Notifications", component: ToastPage }],
};
