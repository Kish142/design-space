import type { DesignModule } from "../types";
import { WelcomePage } from "./pages/welcome/WelcomePage";
import { PersonalInformationPage, PersonalInformationDesignB } from "./pages/personal-information/PersonalInformationPage";

import { CareerSetupDesignA, CareerSetupDesignB } from "./pages/career-setup/CareerSetupPage";

import { ProfessionalBackgroundPage } from "./pages/professional-background/ProfessionalBackgroundPage";

import { CareerPreferencesPage } from "./pages/career-preferences/CareerPreferencesPage";

import { CompletionDesignB, CompletionDesignC } from "./pages/completion/CompletionPage";

export const onboarding: DesignModule = {
  id: "onboarding",
  title: "Onboarding",
  pages: [
    { id: "welcome", title: "Welcome", component: WelcomePage },
    { id: "personal-information", title: "Personal Information", defaultVariant: "a", variants: [{ id: "a", title: "Design A", component: PersonalInformationPage }, { id: "b", title: "Design B", component: PersonalInformationDesignB }] },
    { id: "career-setup", title: "Career Setup", defaultVariant: "b", variants: [{ id: "a", title: "Design A", component: CareerSetupDesignA }, { id: "b", title: "Design B", component: CareerSetupDesignB }] },
    { id: "professional-background", title: "Professional Background", component: ProfessionalBackgroundPage },
    { id: "career-preferences", title: "Career Preferences", component: CareerPreferencesPage },
    { id: "completion", title: "Onboarding Completion", defaultVariant: "b", variants: [{ id: "b", title: "Design B · Personalized welcome", component: CompletionDesignB }, { id: "c", title: "Design C · Career launchpad", component: CompletionDesignC }] },
  ],
};
