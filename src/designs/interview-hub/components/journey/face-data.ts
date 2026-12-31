import type { AiLook, CharacterLook, HumanLook, PortraitLook } from "../../studio.types";
import type { InterviewerLook } from "../home/InterviewerArt";

/** The cartoon that stands in for each professional portrait. AI characters have no cartoon. */
export const cartoons: Record<HumanLook, InterviewerLook> = { slate: "violet", forest: "rose", plum: "teal", sand: "amber", brick: "plum", navy: "navy", stone: "navy", olive: "rose", clay: "plum", indigo: "amber" };

const aiLooks: string[] = ["orbit", "pulse", "prism", "echo", "atlas", "calm"] satisfies AiLook[];
const characterLooks: string[] = ["arjun", "meera", "kofi", "elena", "kenji", "zara"] satisfies CharacterLook[];
export const isCharacter = (look: PortraitLook): look is CharacterLook => characterLooks.includes(look);
/** Glass heads and rendered characters: anyone who is not a drawn person. */
export const isAi = (look: PortraitLook): look is AiLook | CharacterLook => aiLooks.includes(look) || isCharacter(look);
