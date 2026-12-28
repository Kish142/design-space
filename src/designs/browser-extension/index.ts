import type { DesignModule } from "../types";
import { ExtensionAuthorizePage, ExtensionAuthorizeGreenPage } from "./pages/ExtensionAuthorizePage";
import { ExtensionConnectPage } from "./pages/ExtensionConnectPage";
import { ExtensionTabsPage } from "./pages/ExtensionTabsPage";
import { ExtensionPanelPage, ExtensionIntelligencePage, ExtensionCompactPage, ExtensionIllustratedPage, ExtensionApplicationPage, ExtensionCompactApplicationPage, ExtensionSkillWorkflowPage } from "./pages/ExtensionPanelPage";

export const browserExtension: DesignModule = {
  id: "browser-extension",
  title: "Browser Extension",
  pages: [{id:"job-insights",title:"Job Insights Panel",defaultVariant:"a",variants:[{id:"a",title:"Design A · Original",component:ExtensionPanelPage},{id:"b",title:"Design B · Job intelligence assistant",component:ExtensionIntelligencePage},{id:"c",title:"Design C · Compact opportunity brief",component:ExtensionCompactPage},{id:"d",title:"Design D · Illustrated job insights",component:ExtensionIllustratedPage},{id:"e",title:"Design E · Application assistant",component:ExtensionApplicationPage},{id:"f",title:"Design F · Compact application actions",component:ExtensionCompactApplicationPage},{id:"g",title:"Design G · Skill discovery & learning",component:ExtensionSkillWorkflowPage}],width:440,height:940},{id:"tabbed-panel",title:"Tabbed Panel (3 tabs)",component:ExtensionTabsPage,width:440,height:940},{id:"connect",title:"Connect to ResKit",component:ExtensionConnectPage,width:440,height:940},{id:"authorize",title:"Connect page (web tab)",defaultVariant:"a",variants:[{id:"a",title:"Design A · Light header",component:ExtensionAuthorizePage},{id:"b",title:"Design B · Green header",component:ExtensionAuthorizeGreenPage}],width:1512,height:982}],
};
