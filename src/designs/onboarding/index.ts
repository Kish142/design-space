import type { DesignModule } from "../types";
import { WelcomePage } from "./pages/welcome/WelcomePage";
import { PersonalInformationPage, PersonalInformationDesignB } from "./pages/personal-information/PersonalInformationPage";

export const onboarding: DesignModule = {
  id: "onboarding",
  title: "Onboarding",
  pages: [
    { id: "welcome", title: "Welcome", component: WelcomePage },
    { id: "personal-information", title: "Personal Information", defaultVariant: "a", variants: [{ id: "a", title: "Design A", component: PersonalInformationPage }, { id: "b", title: "Design B", component: PersonalInformationDesignB }] },
    { id: "career-setup", title: "Career Setup" },
    { id: "professional-background", title: "Professional Background" },
    { id: "career-preferences", title: "Career Preferences" },
    { id: "role-profiles", title: "Role Profiles" },
  ],
};
