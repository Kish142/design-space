import { createElement } from "react";
import type { DesignModule } from "../types";
import { InterviewHubPage } from "./pages/InterviewHubPage";
import { HubBannerPage } from "./pages/HubBannerPage";
import { InterviewJourneyPage, PracticeStudioPage } from "./pages/FreshHubPages";
import { GaugeBanner } from "./components/banner/GaugeBanner";
import { PassBanner } from "./components/banner/PassBanner";
import { SkylineBanner } from "./components/banner/SkylineBanner";
import { hubAssessments } from "./hub-data";

const ActiveUser = () => createElement(InterviewHubPage, { assessments: hubAssessments });
const NewUser = () => createElement(InterviewHubPage, { assessments: [] });
const Skyline = () => createElement(HubBannerPage, { banner: SkylineBanner });
const Gauge = () => createElement(HubBannerPage, { banner: GaugeBanner });
const Pass = () => createElement(HubBannerPage, { banner: PassBanner });

export const interviewHub: DesignModule = {
  id: "interview-hub",
  title: "Interview Hub",
  pages: [{
    id: "overview",
    title: "Hub Home",
    defaultVariant: "e",
    variants: [
      { id: "a", title: "Design A · Practice in progress", component: ActiveUser },
      { id: "new", title: "Design A · New user", component: NewUser },
      { id: "b", title: "Design B · Skill skyline", component: Skyline },
      { id: "c", title: "Design C · Skill gauge", component: Gauge },
      { id: "d", title: "Design D · Interview pass", component: Pass },
      { id: "e", title: "Design E · Practice studio", component: PracticeStudioPage },
      { id: "f", title: "Design F · Interview journey", component: InterviewJourneyPage },
    ],
  }],
};
