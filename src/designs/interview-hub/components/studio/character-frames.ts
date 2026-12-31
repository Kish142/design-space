import type { CharacterAction, CharacterLook } from "../../studio.types";

export type Frame = "smile" | "listen" | "blink" | "nod" | "ask" | "talk" | "think" | "doubt";

const files = import.meta.glob<string>("../../characters/*.webp", { eager: true, import: "default", query: "?url" });
export const frameUrl = (look: CharacterLook, frame: Frame) => files[`../../characters/${look}-${frame}.webp`];

/** Each action is a short loop of frames, with how long each one stays in milliseconds. Frames in one loop share a head pose, so the head never jumps. */
export const loops: Record<CharacterAction, [frame: Frame, time: number][]> = {
  speaking: [["ask", 210], ["talk", 170], ["ask", 150], ["talk", 260], ["ask", 240], ["talk", 160], ["ask", 180], ["talk", 900]],
  listening: [["listen", 2600], ["blink", 140], ["listen", 1900], ["nod", 420], ["listen", 900], ["blink", 140]],
  nodding: [["listen", 420], ["nod", 380], ["listen", 320], ["nod", 380], ["listen", 1800], ["blink", 140]],
  smiling: [["smile", 4000]],
  thinking: [["think", 4000]],
  doubting: [["doubt", 4000]],
};
/** The one picture that says it best, for people who turn motion off. */
export const still: Record<CharacterAction, Frame> = { speaking: "ask", listening: "listen", nodding: "nod", smiling: "smile", thinking: "think", doubting: "doubt" };
