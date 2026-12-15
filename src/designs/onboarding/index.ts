import type { DesignModule } from "../types";
import { WelcomePage } from "./pages/welcome/WelcomePage";
import { PersonalInformationPage } from "./pages/personal-information/PersonalInformationPage";

export const onboarding: DesignModule = {
  id: "onboarding",
  title: "Onboarding",
  pages: [
    { id: "welcome", title: "Welcome", component: WelcomePage },
    { id: "personal-information", title: "Personal Information", component: PersonalInformationPage },
    { id: "career-setup", title: "Career Setup" },
    { id: "professional-background", title: "Professional Background" },
    { id: "career-preferences", title: "Career Preferences" },
    { id: "role-profiles", title: "Role Profiles" },
  ],
};
