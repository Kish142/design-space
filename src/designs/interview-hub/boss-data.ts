import type { AnswerMode, BossScenario, BossScenarioId, Explanation, Flags, Proof, ProofProfile } from "./boss.types";
import { percentOf } from "./hub-data";

export const passPercent = 60;
export const modeLabels: Record<AnswerMode, string> = { video: "Video", voice: "Voice", written: "Written" };

export const bossScenarios: Record<BossScenarioId, BossScenario> = {
  support: {
    id: "support",
    role: "Customer support",
    title: "Refund reply",
    person: { name: "Meera", detail: "Customer", message: "My new kettle came with a cracked lid. I paid ₹1,899 for it. I want my money back today!" },
    factsTitle: "Facts you can trust",
    facts: [
      { label: "Order", value: "Kettle, ₹1,899, delivered 2 days ago" },
      { label: "Damaged items", value: "Return within 7 days, free pickup" },
      { label: "Refund time", value: "5 to 7 days after pickup" },
      { label: "Extra credit", value: "Only a manager can approve it" },
    ],
    draftTitle: "Reply to Meera",
    code: false,
    lines: [
      { id: "s1", text: "Hi Meera, I'm sorry your kettle came with a cracked lid." },
      { id: "s2", text: "You are inside the 7-day window, so you can return it." },
      { id: "s3", text: "We will collect it from your home for free." },
      { id: "s4", text: "Your full refund of ₹1,989 will start after pickup.", mistake: { why: "Meera paid ₹1,899. The AI swapped two digits.", correct: "Your full refund of ₹1,899 will start after pickup." } },
      { id: "s5", text: "The money will reach your account today.", mistake: { why: "Refunds take 5 to 7 days after pickup. This promise can't be kept.", correct: "The money will reach your account 5 to 7 days after pickup." } },
      { id: "s6", text: "I have also added ₹500 credit for the trouble.", mistake: { why: "Only a manager can approve extra credit.", correct: "I will ask my manager if we can offer extra credit." } },
      { id: "s7", text: "Tell me a good time and I will book the pickup." },
    ],
    reasons: ["Wrong fact", "Breaks a rule", "Wrong tone"],
    explainPrompt: "Your manager asks: “What did you change in the AI's reply, and why?”",
    earnedLine: "Checks AI-written replies before they reach customers",
  },
  developer: {
    id: "developer",
    role: "Frontend developer",
    title: "Cart total",
    person: { name: "Ravi", detail: "Product manager", message: "Customers say the cart total is wrong. I asked the AI to rewrite it. Can you check it before we ship?" },
    factsTitle: "Rules it must follow",
    facts: [
      { label: "Items", value: "Each has a price and a quantity" },
      { label: "Discount", value: "A percentage, taken off the subtotal" },
      { label: "Delivery", value: "₹49, free from ₹999 after discount" },
      { label: "Empty cart", value: "The total is ₹0" },
    ],
    draftTitle: "cartTotal.ts",
    code: true,
    lines: [
      { id: "d1", text: "function cartTotal(items: CartItem[], discount: number) {" },
      { id: "d2", text: "  if (!items) return 0;", mistake: { why: "An empty array is truthy, so an empty cart still pays ₹49 delivery.", correct: "  if (items.length === 0) return 0;" } },
      { id: "d3", text: "  const subtotal = items.reduce((sum, item) => sum + item.price, 0);", mistake: { why: "The quantity is ignored, so 3 shirts cost the same as 1.", correct: "  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);" } },
      { id: "d4", text: "  const discounted = subtotal * (1 - discount / 100);" },
      { id: "d5", text: "  const delivery = discounted > 999 ? 0 : 49;", mistake: { why: "Delivery is free from ₹999. A cart of exactly ₹999 is charged ₹49.", correct: "  const delivery = discounted >= 999 ? 0 : 49;" } },
      { id: "d6", text: "  return discounted + delivery;" },
      { id: "d7", text: "}" },
    ],
    reasons: ["Wrong result", "Misses a case", "Hard to read"],
    explainPrompt: "Ravi asks: “What was wrong with the AI's code, and how did you fix it?”",
    earnedLine: "Reviews AI-written code and catches bugs before release",
  },
};

/** Two marks for each mistake caught, minus one for each correct line flagged. */
export function scoreFlags(scenario: BossScenario, flags: Flags) {
  const mistakes = scenario.lines.filter(line => line.mistake);
  const caught = mistakes.filter(line => flags[line.id]).length;
  const wrongFlags = scenario.lines.filter(line => !line.mistake && flags[line.id]).length;
  const maxMarks = mistakes.length * 2;
  const marks = Math.max(0, caught * 2 - wrongFlags);
  return { mistakes: mistakes.length, caught, wrongFlags, marks, maxMarks, percent: percentOf(marks, maxMarks) };
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function explanationLength({ mode, seconds = 0, text = "" }: Explanation) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return mode === "written" ? `${words} ${words === 1 ? "word" : "words"}` : clock(seconds);
}

export function earnProof(scenario: BossScenario, flags: Flags, explanation: Explanation): Proof {
  const score = scoreFlags(scenario, flags);
  return {
    title: scenario.title,
    summary: `Caught ${score.caught} of ${score.mistakes} AI mistakes and explained the changes.`,
    date: "29 October",
    mode: explanation.mode,
    length: explanationLength(explanation),
    shared: false,
    isNew: true,
  };
}

export const proofProfiles: Record<BossScenarioId, ProofProfile> = {
  support: {
    headline: "Customer Support Executive",
    place: "2 years of experience",
    lines: [
      { id: "ps1", text: "Calms upset customers and keeps them with the company", proof: { title: "Double charge call", summary: "Calmed an angry caller and explained the next step in under two minutes.", date: "21 October", mode: "voice", length: "1:42", shared: true } },
      { id: "ps2", text: "Writes clear replies in English and Hindi", proof: { title: "Late delivery email", summary: "Wrote a clear reply in both languages, with a delivery date and a contact.", date: "18 October", mode: "written", length: "96 words", shared: true } },
      { id: "ps3", text: "Handles 60 customer chats a day" },
      { id: "ps4", text: "Trains new team members" },
    ],
  },
  developer: {
    headline: "Frontend Developer",
    place: "5 years of experience",
    lines: [
      { id: "pd1", text: "Builds accessible forms in React and TypeScript", proof: { title: "Sign-up form", summary: "Built a form with labels, keyboard support and clear errors.", date: "20 October", mode: "video", length: "2:10", shared: true } },
      { id: "pd2", text: "Explains technical problems to non-technical teams", proof: { title: "Website down update", summary: "Told a manager what broke, who was affected and what happens next.", date: "16 October", mode: "voice", length: "1:15", shared: false } },
      { id: "pd3", text: "Cut page load time by 40%" },
      { id: "pd4", text: "Mentors two junior developers" },
    ],
  },
};
