import { createElement } from "react";
import type { DesignModule } from "../types";
import { refinedOnboardingVariantId, withRefinedOnboarding } from "./OnboardingVariant";
import { WelcomePage } from "./pages/welcome/WelcomePage";
import { WelcomeSpotlightPage } from "./pages/welcome/WelcomeSpotlightPage";
import { WelcomeAllAtOncePage } from "./pages/welcome/WelcomeAllAtOncePage";
import { WelcomeProductWallPage } from "./pages/welcome/WelcomeProductWallPage";
import { PersonalInformationPage, PersonalInformationDesignB } from "./pages/personal-information/PersonalInformationPage";

import { CareerSetupDesignA, CareerSetupDesignB } from "./pages/career-setup/CareerSetupPage";

import { ProfessionalBackgroundPage } from "./pages/professional-background/ProfessionalBackgroundPage";

import { CareerPreferencesPage } from "./pages/career-preferences/CareerPreferencesPage";

import { CompletionDesignB, CompletionDesignC } from "./pages/completion/CompletionPage";

const refined = refinedOnboardingVariantId;
const WelcomeRefined = withRefinedOnboarding(WelcomePage);
const PersonalInformationRefined = withRefinedOnboarding(PersonalInformationPage);
const CareerSetupRefined = withRefinedOnboarding(CareerSetupDesignB);
const ProfessionalBackgroundRefined = withRefinedOnboarding(() => createElement<{refined:boolean}>(ProfessionalBackgroundPage, { refined: true }));
const CareerPreferencesRefined = withRefinedOnboarding(CareerPreferencesPage);
const CompletionRefined = withRefinedOnboarding(CompletionDesignC);

export const onboarding: DesignModule = {
  id: "onboarding",
  title: "Onboarding",
  pages: [
    { id: "welcome", title: "Welcome", defaultVariant: "c", variants: [{ id: "a", title: "Design A · Original", component: WelcomePage }, { id: refined, title: "Design B · Refined", component: WelcomeRefined }, { id: "c", title: "Design C · Spotlight", component: WelcomeSpotlightPage }, { id: "d", title: "Design D · All at once", component: WelcomeAllAtOncePage }, { id: "e", title: "Design E · Product wall", component: WelcomeProductWallPage }] },
    { id: "personal-information", title: "Personal Information", defaultVariant: "a", variants: [{ id: "a", title: "Design A", component: PersonalInformationPage }, { id: "b", title: "Design B", component: PersonalInformationDesignB }, { id: refined, title: "Design C · Refined", component: PersonalInformationRefined }] },
    { id: "career-setup", title: "Career Setup", defaultVariant: "b", variants: [{ id: "a", title: "Design A", component: CareerSetupDesignA }, { id: "b", title: "Design B", component: CareerSetupDesignB }, { id: refined, title: "Design C · Refined", component: CareerSetupRefined }] },
    { id: "professional-background", title: "Professional Background", defaultVariant: "a", variants: [{ id: "a", title: "Design A · Original", component: ProfessionalBackgroundPage }, { id: refined, title: "Design B · Refined", component: ProfessionalBackgroundRefined }] },
    { id: "career-preferences", title: "Career Preferences", defaultVariant: "a", variants: [{ id: "a", title: "Design A · Original", component: CareerPreferencesPage }, { id: refined, title: "Design B · Refined", component: CareerPreferencesRefined }] },
    { id: "completion", title: "Onboarding Completion", defaultVariant: "c", variants: [{ id: "b", title: "Design B · Personalized welcome", component: CompletionDesignB }, { id: "c", title: "Design C · Career launchpad", component: CompletionDesignC }, { id: refined, title: "Design D · Refined", component: CompletionRefined }] },
  ],
};
