import type { DesignModule } from "../types";
import { ResumeStudioPage } from "./pages/ResumeStudioPage";

export const resumeStudio: DesignModule = {
  id: "resume-studio", title: "Resume Studio", pages: [
    {id:"builder",title:"Resume Builder",component:ResumeStudioPage},
  ],
};
