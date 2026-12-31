import { createElement } from "react";
import type { DesignModule } from "../types";
import { AskAIPage } from "./pages/AskAIPage";
import { AskAuroraPage } from "./pages/AskAuroraPage";

const Original=()=>createElement(AskAIPage,{variant:"a"});
const Refined=()=>createElement(AskAIPage,{variant:"b"});
const SkillProjects=()=>createElement(AskAIPage,{variant:"b",skillWorkflow:true});
const Aurora=()=>createElement(AskAuroraPage);
export const askAI: DesignModule={
  id:"ask-ai",
  title:"Ask AI",
  pages:[{id:"overview",title:"Ask AI workspace",defaultVariant:"d",variants:[
    {id:"a",title:"Design A · Celestial orbit",component:Original},
    {id:"b",title:"Design B · Refined context cards",component:Refined},
    {id:"c",title:"Design C · Project learning skills",component:SkillProjects},
    {id:"d",title:"Design D · Aurora",component:Aurora},
  ]}],
};
