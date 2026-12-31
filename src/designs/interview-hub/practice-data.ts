/** Spot the mistake: one of each job's three statements is wrong. */
export const aiStatements = {
  developer: { lines: ["A list item in React needs a stable key.", "Promise.all waits for every promise, even if one rejects.", "A label element gives a form field its name."], wrong: 1, why: "Promise.all stops at the first rejection. Promise.allSettled waits for all of them." },
  nurse: { lines: ["Clean your hands before touching a patient.", "In SBAR, the S means Situation.", "Alcohol handrub needs about 5 seconds."], wrong: 2, why: "The WHO guidance is 20 to 30 seconds." },
};
