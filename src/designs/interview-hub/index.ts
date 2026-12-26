import { createElement } from "react";
import type { DesignModule } from "../types";
import { InterviewHubPage } from "./pages/InterviewHubPage";
import { HubBannerPage } from "./pages/HubBannerPage";
import { InterviewJourneyPage, PracticeStudioPage } from "./pages/FreshHubPages";
import { BossOfAIPage } from "./pages/BossOfAIPage";
import { GaugeBanner } from "./components/banner/GaugeBanner";
import { PassBanner } from "./components/banner/PassBanner";
import { SkylineBanner } from "./components/banner/SkylineBanner";
import { hubAssessments } from "./hub-data";

const ActiveUser = () => createElement(InterviewHubPage, { assessments: hubAssessments });
const NewUser = () => createElement(InterviewHubPage, { assessments: [] });
const Skyline = () => createElement(HubBannerPage, { banner: SkylineBanner });
const Gauge = () => createElement(HubBannerPage, { banner: GaugeBanner });
const Pass = () => createElement(HubBannerPage, { banner: PassBanner });
const BossSupport = () => createElement(BossOfAIPage, { scenario: "support" });
const BossDeveloper = () => createElement(BossOfAIPage, { scenario: "developer" });
const ProofSupport = () => createElement(BossOfAIPage, { scenario: "support", step: "proof" });
const ProofDeveloper = () => createElement(BossOfAIPage, { scenario: "developer", step: "proof" });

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
  }, {
    id: "boss-of-ai",
    title: "Be the Boss of AI",
    defaultVariant: "support",
    variants: [
      { id: "support", title: "Customer support", component: BossSupport },
      { id: "developer", title: "Frontend developer", component: BossDeveloper },
    ],
  }, {
    id: "proof-resume",
    title: "Proof Resume",
    defaultVariant: "support",
    variants: [
      { id: "support", title: "Customer support", component: ProofSupport },
      { id: "developer", title: "Frontend developer", component: ProofDeveloper },
    ],
  }],
};
