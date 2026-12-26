import type { TestSettings } from "./store";

type Outcome = TestSettings["outcome"];

/** Whether the employer gets the application. The site may still not say so. */
export const wasReceived = (outcome: Outcome) => outcome !== "error" && outcome !== "hang";

export const answerDelay = (outcome: Outcome) => (outcome === "slow" ? 6000 : 900);
