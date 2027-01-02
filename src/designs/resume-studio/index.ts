import { createElement } from "react";
import type { DesignModule } from "../types";
import { ResumeStudioOverviewPage } from "./pages/ResumeStudioOverviewPage";
import { ResumeStudioPage } from "./pages/ResumeStudioPage";
import { ResumesChatPage } from "../page-ai/pages/ResumesChat";
import { PageAssistantDemo } from "../page-ai/pages/PageAssistantDemo";

const Overview=()=>createElement(ResumeStudioOverviewPage);
const Original=()=>createElement(ResumeStudioPage,{variant:"a"});
const Refined=()=>createElement(ResumeStudioPage,{variant:"b"});
const EmeraldMist=()=>createElement(ResumeStudioPage,{variant:"c"});

const ConfirmedSkills=()=>createElement(ResumeStudioPage,{variant:"c",skillWorkflow:true});
// Emerald mist with the chosen AI chat from the Page AI chat module.
const WithChat=()=>createElement(PageAssistantDemo,{stage:"button",look:"final"});
export const resumeStudio: DesignModule = {
  id: "resume-studio", title: "Resume Studio", pages: [
    {id:"overview",title:"Resume Overview",variants:[
      {id:"a",title:"Design A",component:Overview},
      {id:"b",title:"Design B · AI chat",component:ResumesChatPage},
    ],defaultVariant:"a"},
    {id:"builder",title:"Resume Builder",variants:[
      {id:"a",title:"Design A · Original",component:Original},
      {id:"b",title:"Design B · Refined editor",component:Refined},
      {id:"c",title:"Design C · Emerald mist",component:EmeraldMist},
      {id:"d",title:"Design D · Confirmed skill imports",component:ConfirmedSkills},
      {id:"e",title:"Design E · AI chat",component:WithChat},
    ],defaultVariant:"c"},
  ],
};
