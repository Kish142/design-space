import { createElement } from "react";
import type { ComponentType } from "react";
import type { TestStart } from "./components/SkillTest";
import { PlanChatPage, PracticeHomeChatPage, SkillsChatPage } from "../page-ai/pages/PracticeChat";
import type { DesignModule, DesignPage } from "../types";
import type { HomeCase } from "./data/home-state";
import type { PlanCase } from "./data/schedule";
import { MyPlanPage } from "./pages/MyPlanPage";
import { PracticeHomePage } from "./pages/PracticeHomePage";
import { SkillsPage } from "./pages/SkillsPage";
import type { SkillsView, SpeakStart } from "./pages/SkillsPage";

/** A page, and the same page with the AI chat. The routes lead from "b" to "b". */
const withChat = (id: string, title: string, component: ComponentType, chat: ComponentType): DesignPage =>
  ({ id, title, defaultVariant: "a", variants: [{ id: "a", title: "Design A", component }, { id: "b", title: "Design B · AI chat", component: chat }] });
const home = (id: string, title: string, page: HomeCase | "ready") => withChat(id, title, () => createElement(PracticeHomePage, { page }), () => createElement(PracticeHomeChatPage, { page }));
const plan = (id: string, title: string, page: PlanCase) => withChat(id, title, () => createElement(MyPlanPage, { page }), () => createElement(PlanChatPage, { page }));
const skills = (id: string, title: string, page: HomeCase, start?: SkillsView) => withChat(id, title, () => createElement(SkillsPage, { page, start }), () => createElement(SkillsChatPage, { page, start }));
/** Sample answers. The last ones are for the result: state and effects need practice. */
const level: Record<number, number[]> = { 0: [1], 1: [0], 2: [2], 3: [3], 4: [2], 5: [0], 6: [0, 1], 7: [1, 0, 3, 2], 8: [1], 9: [0] };
const effects: Record<number, number[]> = { 0: [3], 1: [3], 2: [0], 3: [1], 4: [2] };
const test = (id: string, title: string, start: Partial<TestStart> = {}, checkId = "react-level", page: HomeCase = "new") =>
  ({ id, title, component: () => createElement(SkillsPage, { page, start: "check", checkId, test: { phase: "test", at: 0, answers: {}, ...start } }) });
/** A question in the middle of a test, with the ones before it answered. */
const question = (id: string, title: string, at: number) => test(id, title, { at, answers: Object.fromEntries(Object.entries(level).filter(([i]) => Number(i) < at)) });

const speak = (id: string, title: string, phase: SpeakStart["phase"], tries: SpeakStart["tries"] = []) => ({ id, title, component: () => createElement(SkillsPage, { page: "none", start: "speak", speak: { phase, tries } }) });

/** Practice Hub is the new name of Interview Hub. Each case is its own page. Mock interviews follows once it is agreed. */
export const practiceHub: DesignModule = {
  id: "practice-hub",
  title: "Practice Hub",
  pages: [
    home("home-new-user", "Home: new user", "new"),
    home("home-plan-ready", "Home: new user with a plan", "ready"),
    home("home-no-interview", "Home: no interview yet", "none"),
    home("home-interview-soon", "Home: interview in 4 days", "soon"),
    home("home-interview-today", "Home: interview today", "today"),
    home("home-after-interview", "Home: after the interview", "after"),
    plan("plan-first-questions", "Practice plan: first questions", "new"),
    plan("plan-ready", "Practice plan: the plan is ready", "ready"),
    plan("plan-no-interview", "Practice plan: no interview yet", "none"),
    plan("plan-interview-found", "Practice plan: a new interview is found", "found"),
    plan("plan-interview-soon", "Practice plan: interview in 4 days", "soon"),
    plan("plan-interview-today", "Practice plan: interview today", "today"),
    plan("plan-after-interview", "Practice plan: after the interview", "after"),
    skills("skills-new-user", "Skills: new user", "new"),
    skills("skills-no-interview", "Skills: no interview yet", "none"),
    skills("skills-interview-soon", "Skills: interview in 4 days", "soon"),
    skills("skills-interview-today", "Skills: interview today", "today"),
    skills("skills-after-interview", "Skills: after the interview", "after"),
    skills("skills-one-skill", "Skills: one skill", "none", "skill"),
    test("test-start", "Skill test: start", { phase: "start" }),
    question("test-pick-one", "Skill test: pick one", 0),
    question("test-pick-all", "Skill test: pick all that apply", 6),
    question("test-read-code", "Skill test: read the code", 4),
    question("test-find-mistake", "Skill test: find the mistake", 2),
    question("test-fill-gap", "Skill test: fill the gap", 8),
    question("test-put-in-order", "Skill test: put in order", 7),
    test("test-before-finish", "Skill test: before you finish", { phase: "finish", at: 9, answers: { ...level, 3: [] }, marked: [5] }),
    test("test-result-level", "Skill test result: your first level", { phase: "result", answers: level }),
    test("test-result-strong", "Skill test result: the topic is strong", { phase: "result", answers: effects }, "react-effects", "none"),
    test("test-result-practice", "Skill test result: needs practice", { phase: "result", answers: { ...effects, 1: [1], 3: [] } }, "react-effects", "none"),
    test("test-answer-right", "Skill test answers: right", { phase: "review", at: 4, answers: level }),
    test("test-answer-wrong", "Skill test answers: wrong", { phase: "review", at: 6, answers: level }),
    speak("speak-get-ready", "Speaking practice: get ready", "ready"),
    speak("speak-recording", "Speaking practice: the user speaks", "speaking"),
    speak("speak-microphone-off", "Speaking practice: microphone is off", "blocked"),
    speak("speak-type-instead", "Speaking practice: type instead", "typing"),
    speak("speak-needs-work", "Speaking feedback: needs work", "feedback", ["Needs work"]),
    speak("speak-nearly-there", "Speaking feedback: nearly there", "feedback", ["Nearly there"]),
    speak("speak-clear", "Speaking feedback: clear", "feedback", ["Nearly there", "Clear"]),
    speak("speak-saved-recordings", "Speaking practice: saved recordings", "ready", ["Needs work", "Nearly there", "Clear"]),
    skills("skills-examples-empty", "My examples: new user", "new", "examples"),
    skills("skills-examples", "My examples", "none", "examples"),
  ],
};
