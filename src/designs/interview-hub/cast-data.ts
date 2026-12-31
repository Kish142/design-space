import type { Person } from "./journey.types";
import type { AiLook, CharacterLook } from "./studio.types";

/** More people for the interview table (Design P). All fictional. */
const morePeople: Record<string, Person[]> = {
  developer: [
    { id: "architect", look: "stone", name: "Martin Cole", job: "Software architect", asks: "How would you split this app so three teams can work on it?" },
    { id: "quality", look: "olive", name: "Layla Hassan", job: "Quality lead", asks: "How do you know a change is safe to release?" },
    { id: "founder", look: "clay", name: "Rosa Mendes", job: "Startup founder", asks: "You have two weeks. What do you build first?" },
    { id: "customer", look: "indigo", name: "Harpreet Gill", job: "Customer support lead", asks: "How would you explain a bug to an upset customer?" },
  ],
  nurse: [
    { id: "safety", look: "stone", name: "Martin Cole", job: "Patient safety lead", asks: "Tell me about a near miss. What did you change?" },
    { id: "educator", look: "olive", name: "Layla Hassan", job: "Clinical educator", asks: "How do you keep your clinical knowledge up to date?" },
    { id: "emergency", look: "clay", name: "Rosa Mendes", job: "Emergency nurse", asks: "Three patients need you at once. Who do you see first?" },
    { id: "pharmacist", look: "indigo", name: "Harpreet Gill", job: "Pharmacist", asks: "What do you check before giving a high-risk medicine?" },
  ],
};

/** AI characters: each has one way of asking, not a personality. The job line says what it does. */
const characters: { look: AiLook; name: string; job: string; asks: Record<string, string> }[] = [
  { look: "orbit", name: "Orbit", job: "Keeps asking why", asks: { developer: "Why did you choose that approach, and why not the other one?", nurse: "Why did you act at that moment, and not earlier?" } },
  { look: "pulse", name: "Pulse", job: "Quick, short questions", asks: { developer: "In one sentence, what does a cache do?", nurse: "In one sentence, what is a pressure ulcer?" } },
  { look: "prism", name: "Prism", job: "Shows you other views", asks: { developer: "How would a designer see that decision?", nurse: "How would the patient's family see that decision?" } },
  { look: "echo", name: "Echo", job: "Asks for proof", asks: { developer: "You said it got faster. How did you measure that?", nurse: "You said care improved. What showed you that?" } },
  { look: "atlas", name: "Atlas", job: "Covers the whole job ad", asks: { developer: "The job ad asks for accessibility. Where have you done it?", nurse: "The job ad asks for leadership. Where have you led?" } },
  { look: "calm", name: "Calm", job: "Slow, with time to think", asks: { developer: "Take your time. What work are you proud of?", nurse: "Take your time. Which patient taught you the most?" } },
];

/** The same six ways of asking, with a face (Design R). */
const faces: Record<AiLook, { look: CharacterLook; name: string }> = {
  orbit: { look: "arjun", name: "Arjun" }, echo: { look: "meera", name: "Meera" }, prism: { look: "kofi", name: "Kofi" },
  atlas: { look: "elena", name: "Elena" }, pulse: { look: "kenji", name: "Kenji" }, calm: { look: "zara", name: "Zara" },
};
export const characterCast = (jobId: string): Person[] => [
  ...(morePeople[jobId] ?? morePeople.developer),
  ...characters.map(({ asks, job, look }) => ({ ...faces[look], job, id: `ai-${faces[look].look}`, asks: asks[jobId] ?? asks.developer })),
];

export const castFor = (jobId: string): Person[] => [
  ...(morePeople[jobId] ?? morePeople.developer),
  ...characters.map(({ asks, ...item }) => ({ ...item, id: `ai-${item.look}`, asks: asks[jobId] ?? asks.developer })),
];
