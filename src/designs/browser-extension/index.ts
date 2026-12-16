import type { DesignModule } from "../types";
import { ExtensionPanelPage } from "./pages/ExtensionPanelPage";

export const browserExtension: DesignModule = {
  id: "browser-extension",
  title: "Browser Extension",
  pages: [{id:"job-insights",title:"Job Insights Panel",component:ExtensionPanelPage,width:440,height:940}],
};
