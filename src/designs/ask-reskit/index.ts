import { createElement } from "react";
import type { DesignModule, DesignPage } from "../types";
import { AskResKitPage } from "./pages/AskResKitPage";
import type { AskStart } from "./pages/AskResKitPage";
import type { AskLook } from "./pages/AskLooks";
import type { SuggestionLayout } from "./pages/AskSuggestions";

// One page per case, so each can be revised and get more variants on its own.
const page = (id: string, title: string, start?: AskStart): DesignPage =>
  ({ id, title, variants: [{ id: "a", title: "Design A", component: () => createElement(AskResKitPage, { start }) }] });

const home = (id: string, title: string, look?: AskLook, layout?: SuggestionLayout) =>
  ({ id, title, component: () => createElement(AskResKitPage, { look, layout }) });

export const askResKit: DesignModule = {
  id: "ask-reskit",
  title: "Ask ResKit",
  pages: [
    {
      id: "overview",
      title: "Home",
      defaultVariant: "p2",
      variants: [
        home("p1", "P1 · Folder tabs", "wash-original", "folder"),
        home("p2", "P2 · Open pictures", "wash-original", "open"),
        home("p3", "P3 · Side by side", "wash-original", "side"),
        home("n1", "N1 · One section, tabs", "wash-original", "tabs"),
        home("n2", "N2 · One section, topic cards", "wash-original", "art"),
        home("n3", "N3 · Job search only", "wash-original", "only"),
        home("m1", "M1 · Simple list", "wash-original", "list"),
        home("m2", "M2 · Next step first", "wash-original", "lead"),
        home("m3", "M3 · Four cards", "wash-original", "cards"),
        home("m4", "M4 · Short buttons", "wash-original", "pills"),
        home("l1", "L1 · Two by two", "wash-original"),
      ],
    },
    {
      id: "home-earlier",
      title: "Home, earlier designs",
      variants: [
        home("a", "Design A · Aurora"),
        home("b", "Design B · Misty valley", "valley"),
        home("c", "Design C · In bloom", "bloom"),
        home("d", "Design D · Career map", "map"),
        home("e", "Design E · Paper cut", "paper"),
        home("f", "Design F · Silk lines", "silk"),
        home("g", "Design G · Plain ivory", "ivory"),
        home("h", "H1 · All corners", "wash"),
        home("h2", "H2 · Thin arcs", "wash-arcs"),
        home("h3", "H3 · Soft circles", "wash-circles"),
        home("h4", "H4 · Dots", "wash-dots"),
        home("h5", "H5 · Sparks", "wash-sparks"),
        home("h6", "H6 · Leaf", "wash-leaf"),
        home("h7", "H7 · No shapes", "wash-plain"),
        home("h8", "H8 · Icon rings", "wash-echo"),
        home("h9", "H9 · ResKit AI mark", "wash-mark"),
        home("h10", "H10 · Resume", "wash-resume"),
        home("h11", "H11 · Question and answer", "wash-chat"),
        home("h12", "H12 · Career steps", "wash-steps"),
        home("k1", "K1 · Soft folds", "wash-folds"),
        home("k2", "K2 · Window light", "wash-window"),
        home("k3", "K3 · Arch", "wash-arch"),
        home("k4", "K4 · Long curves", "wash-horizon"),
        home("k5", "K5 · Dotted", "wash-dotted"),
        home("i", "Design I · Letterhead", "letter"),
        home("j", "Design J · Green band", "band"),
      ],
    },
    page("new-user", "Home, new user", { newUser: true }),
    page("chats", "Chats and search", { panel: "chats" }),
    page("projects", "Projects", { panel: "projects" }),
    page("library", "Library", { panel: "library" }),
    page("knowledge", "What ResKit AI knows", { panel: "knows" }),
    page("job-fit", "Job fit", { ask: ["Am I a good fit for the Northstar Labs job?"] }),
    page("resume-review", "Resume review", { ask: ["Review my resume", "Use my Full Stack Resume"] }),
    page("resume-rewrite", "Resume rewrite", { ask: ["Make my first bullet stronger"] }),
    page("resume-handoff", "Send to Resume Studio", { ask: ["Customize my resume for Northstar Labs. Focus on performance and keep it to one page."] }),
    page("interview-prep", "Interview prep", { ask: ["What should I prepare for my Northstar Labs interview?"] }),
    page("practice-mistake", "Practice mistake", { ask: ["Explain the accessibility question I got wrong"] }),
    page("compare-offers", "Compare offers", { ask: ["Compare my offers from Scale Products and Silverleaf Labs"] }),
    page("follow-up", "Follow-up message", { ask: ["Should I follow up with Cobalt Studio?"] }),
    page("scam-check", "Scam check", { ask: ["Is this real? \"Congratulations! You are selected at Northwind Tech. Pay ₹2,500 for laptop registration. Contact northwind.hr2026@gmail.com.\""] }),
    page("memory", "Memory", { ask: ["I can't relocate, my parents are in Chennai."] }),
    page("career-direction", "Career direction", { ask: ["What should I do next in my career?"] }),
    page("learning", "Learning a topic", { ask: ["Teach me closures step by step"] }),
    page("id-warning", "ID document warning", { file: "Aadhaar card.jpg" }),
    page("error", "Error and retry", { ask: ["Teach me closures when the connection drops"] }),
  ],
};
