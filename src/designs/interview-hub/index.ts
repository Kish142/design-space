import { createElement } from "react";
import { CommandHubPage } from "./pages/CommandHubPage";
import type { DesignModule } from "../types";
import { InterviewHubPage } from "./pages/InterviewHubPage";
import { HubBannerPage } from "./pages/HubBannerPage";
import { InterviewJourneyPage, PracticeStudioPage } from "./pages/FreshHubPages";
import { BossOfAIPage } from "./pages/BossOfAIPage";
import { JobPrepPage } from "./pages/JobPrepPage";
import { InterviewRoomPage } from "./pages/InterviewRoomPage";
import { LaunchpadPage } from "./pages/LaunchpadPage";
import { InterviewRoutePage } from "./pages/InterviewRoutePage";
import { InterviewStudioPage } from "./pages/InterviewStudioPage";
import { GaugeBanner } from "./components/banner/GaugeBanner";
import { PassBanner } from "./components/banner/PassBanner";
import { SkylineBanner } from "./components/banner/SkylineBanner";
import { hubAssessments } from "./hub-data";

const CommandCenter = () => createElement(CommandHubPage, { layout: "command" });
const PracticeStudio = () => createElement(CommandHubPage, { layout: "studio" });
const CareerJourney = () => createElement(CommandHubPage, { layout: "journey" });
const ActiveUser = () => createElement(InterviewHubPage, { assessments: hubAssessments });
const NewUser = () => createElement(InterviewHubPage, { assessments: [] });
const Skyline = () => createElement(HubBannerPage, { banner: SkylineBanner });
const Gauge = () => createElement(HubBannerPage, { banner: GaugeBanner });
const Pass = () => createElement(HubBannerPage, { banner: PassBanner });
const BossSupport = () => createElement(BossOfAIPage, { scenario: "support" });
const BossDeveloper = () => createElement(BossOfAIPage, { scenario: "developer" });
const ProofSupport = () => createElement(BossOfAIPage, { scenario: "support", step: "proof" });
const ProofDeveloper = () => createElement(BossOfAIPage, { scenario: "developer", step: "proof" });
const PrepNurse = () => createElement(JobPrepPage, { job: "nurse" });
const PrepDeveloper = () => createElement(JobPrepPage, { job: "developer" });
const DefenceNurse = () => createElement(JobPrepPage, { job: "nurse", claim: "handover" });
const DefenceDeveloper = () => createElement(JobPrepPage, { job: "developer", claim: "performance" });
const StudioDeveloper = () => createElement(InterviewStudioPage, { job: "developer" });
const StudioNurse = () => createElement(InterviewStudioPage, { job: "nurse" });
const StudioStyles = () => createElement(InterviewStudioPage, { job: "developer", choosable: true });
const StudioStylesNurse = () => createElement(InterviewStudioPage, { job: "nurse", choosable: true });
const StudioCustom = () => createElement(InterviewStudioPage, { view: "custom" });
const StudioLive = () => createElement(InterviewStudioPage, { view: "live" });
const StudioReport = () => createElement(InterviewStudioPage, { view: "report" });
const StudioMcq = () => createElement(InterviewStudioPage, { view: "mcq" });
const StudioMcqNurse = () => createElement(InterviewStudioPage, { job: "nurse", view: "mcq" });
const StudioCoding = () => createElement(InterviewStudioPage, { view: "coding" });

const JourneyHome = () => createElement(InterviewRoutePage, { view: "route", job: "developer" });
const JourneyNurse = () => createElement(InterviewRoutePage, { view: "route", job: "nurse" });
const RoundsEditorPage = () => createElement(InterviewRoutePage, { view: "rounds", table: true, characters: true, explore: true });
const EditRoundsPage = () => createElement(InterviewRoutePage, { view: "rounds" });
const TableDeveloper = () => createElement(InterviewRoutePage, { view: "room", table: true });
const TableNurse = () => createElement(InterviewRoutePage, { view: "room", job: "nurse", table: true });
const RoomsDeveloper = () => createElement(InterviewRoutePage, { view: "practise", table: true });
const CharacterHome = () => createElement(InterviewRoutePage, { table: true, characters: true });
const CharacterHomeNurse = () => createElement(InterviewRoutePage, { job: "nurse", table: true, characters: true });
const ExploreHome = () => createElement(InterviewRoutePage, { view: "explore", table: true, characters: true, explore: true });
const ExploreHomeNurse = () => createElement(InterviewRoutePage, { job: "nurse", view: "explore", table: true, characters: true, explore: true });
const ExploreCompanies = () => createElement(InterviewRoutePage, { view: "explore", part: "companies", table: true, characters: true, explore: true });
const ExploreAssessments = () => createElement(InterviewRoutePage, { view: "explore", part: "assessments", table: true, characters: true, explore: true });
const SetupRoom = () => createElement(InterviewRoutePage, { view: "room", table: true, characters: true, explore: true });
const CharacterRoom = () => createElement(InterviewRoutePage, { view: "room", table: true, characters: true });
const PlainHome = () => createElement(InterviewRoutePage, { table: true, plain: true });
const PlainHomeNurse = () => createElement(InterviewRoutePage, { job: "nurse", table: true, plain: true });
const PlainRoom = () => createElement(InterviewRoutePage, { view: "room", table: true, plain: true });
const SkillPractise = () => createElement(InterviewRoutePage, { view: "practise", table: true, characters: true, explore: true });
const PlainPractise = () => createElement(InterviewRoutePage, { view: "practise", table: true, plain: true });
const RoomPage = () => createElement(InterviewRoutePage, { view: "room" });
const PractisePage = () => createElement(InterviewRoutePage, { view: "practise" });
const ScenarioPage = () => createElement(InterviewRoutePage, { view: "scenario" });
const JourneyPlanPage = () => createElement(InterviewRoutePage, { view: "route", table: true, characters: true, explore: true });
const StoryShelfPage = () => createElement(InterviewRoutePage, { view: "stories", table: true, characters: true, explore: true });
const ReadyBoardPage = () => createElement(InterviewRoutePage, { view: "readiness", table: true, characters: true, explore: true });
const StoriesPage = () => createElement(InterviewRoutePage, { view: "stories" });
const ReplayAgain = () => createElement(InterviewRoutePage, { view: "replay", table: true, characters: true, explore: true });
const ReplayPage = () => createElement(InterviewRoutePage, { view: "replay" });
const ReadinessPage = () => createElement(InterviewRoutePage, { view: "readiness" });
const JobMatchPage = () => createElement(InterviewRoutePage, { view: "intelligence", table: true, characters: true, explore: true });
const IntelligencePage = () => createElement(InterviewRoutePage, { view: "intelligence" });

export const interviewHub: DesignModule = {
  id: "interview-hub",
  title: "Interview Hub",
  pages: [{
    id: "overview",
    title: "Hub Home",
    defaultVariant: "s",
    variants: [
      { id: "a", title: "Design A · Practice in progress", component: ActiveUser },
      { id: "new", title: "Design A · New user", component: NewUser },
      { id: "b", title: "Design B · Skill skyline", component: Skyline },
      { id: "c", title: "Design C · Skill gauge", component: Gauge },
      { id: "d", title: "Design D · Interview pass", component: Pass },
      { id: "e", title: "Design E · Practice studio", component: PracticeStudioPage },
      { id: "f", title: "Design F · Interview journey", component: InterviewJourneyPage },
      { id: "g", title: "Design G · Job preparation, nurse", component: PrepNurse },
      { id: "g-developer", title: "Design G · Job preparation, developer", component: PrepDeveloper },
      { id: "h", title: "Design H · Start screen", component: LaunchpadPage },
      { id: "i", title: "Design I · Interview room", component: InterviewRoomPage },
      { id: "j", title: "Design J · Complete hub, developer", component: StudioDeveloper },
      { id: "j-nurse", title: "Design J · Complete hub, nurse", component: StudioNurse },
      { id: "k", title: "Design K · Cartoon or professional, developer", component: StudioStyles },
      { id: "k-nurse", title: "Design K · Cartoon or professional, nurse", component: StudioStylesNurse },
      { id: "l", title: "Design L · Interview journey, developer", component: JourneyHome },
      { id: "l-nurse", title: "Design L · Interview journey, nurse", component: JourneyNurse },
      { id: "m", title: "Design M · Interview command center", component: CommandCenter },
      { id: "n", title: "Design N · Practice studio", component: PracticeStudio },
      { id: "o", title: "Design O · Career journey", component: CareerJourney },
      { id: "p", title: "Design P · Interview table, developer", component: TableDeveloper },
      { id: "p-nurse", title: "Design P · Interview table, nurse", component: TableNurse },
      { id: "q", title: "Design Q · No illustrations, developer", component: PlainHome },
      { id: "q-nurse", title: "Design Q · No illustrations, nurse", component: PlainHomeNurse },
      { id: "r", title: "Design R · 3D AI characters, developer", component: CharacterHome },
      { id: "r-nurse", title: "Design R · 3D AI characters, nurse", component: CharacterHomeNurse },
      { id: "s", title: "Design S · Roles, companies and skill tests", component: ExploreHome },
      { id: "s-nurse", title: "Design S · Start here, nurse", component: ExploreHomeNurse },
    ],
  },
  { id: "explore", title: "Start here", defaultVariant: "roles", variants: [
    { id: "roles", title: "Roles", component: ExploreHome },
    { id: "companies", title: "Companies", component: ExploreCompanies },
    { id: "assessments", title: "Skill tests", component: ExploreAssessments },
  ] },
  { id: "my-journey", title: "My Journey", defaultVariant: "plan", variants: [
    { id: "plan", title: "Days until your interview", component: JourneyPlanPage },
    { id: "line", title: "Line of rounds", component: JourneyHome },
  ] },
  { id: "edit-rounds", title: "Edit Rounds", defaultVariant: "editor", variants: [
    { id: "editor", title: "One round at a time", component: RoundsEditorPage },
    { id: "list", title: "Long list", component: EditRoundsPage },
  ] },
  { id: "interview-room", title: "Interview Room", defaultVariant: "setup", variants: [
    { id: "setup", title: "Set up on one screen", component: SetupRoom },
    { id: "characters", title: "3D AI characters", component: CharacterRoom },
    { id: "plan", title: "Interview plan", component: PlainRoom },
    { id: "table", title: "Interview table", component: TableDeveloper },
    { id: "cards", title: "Cards", component: RoomPage },
  ] },
  { id: "practise", title: "Skill Practice", defaultVariant: "skills", variants: [
    { id: "skills", title: "Practise by skill", component: SkillPractise },
    { id: "plain", title: "No illustrations", component: PlainPractise },
    { id: "rooms", title: "Try it on the card", component: RoomsDeveloper },
    { id: "columns", title: "Columns", component: PractisePage },
  ] },
  { id: "scenario", title: "Scenario Simulator", component: ScenarioPage },
  { id: "story-bank", title: "Career Story Bank", defaultVariant: "shelf", variants: [
    { id: "shelf", title: "Question and story", component: StoryShelfPage },
    { id: "table", title: "Table", component: StoriesPage },
  ] },
  { id: "answer-replay", title: "Answer Replay", defaultVariant: "review", variants: [
    { id: "review", title: "Listen, fix and try again", component: ReplayAgain },
    { id: "wave", title: "Dark player", component: ReplayPage },
  ] },
  { id: "readiness", title: "Readiness Map", defaultVariant: "board", variants: [
    { id: "board", title: "Skills by level", component: ReadyBoardPage },
    { id: "bars", title: "Bars", component: ReadinessPage },
  ] },
  { id: "career-intelligence", title: "Career Intelligence", defaultVariant: "match", variants: [
    { id: "match", title: "Job description and your proof", component: JobMatchPage },
    { id: "list", title: "List", component: IntelligencePage },
  ] },
  { id: "create-interview", title: "Create Interview", component: StudioCustom },
  { id: "live-interview", title: "Live Interview", component: StudioLive },
  { id: "interview-report", title: "Interview Report", component: StudioReport },
  { id: "multiple-choice", title: "Multiple Choice", defaultVariant: "developer", variants: [
    { id: "developer", title: "Frontend developer", component: StudioMcq },
    { id: "nurse", title: "Nurse", component: StudioMcqNurse },
  ] },
  { id: "coding", title: "Coding", component: StudioCoding },
  {
    id: "resume-defence",
    title: "Resume Defence",
    defaultVariant: "nurse",
    variants: [
      { id: "nurse", title: "Nurse", component: DefenceNurse },
      { id: "developer", title: "Frontend developer", component: DefenceDeveloper },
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
