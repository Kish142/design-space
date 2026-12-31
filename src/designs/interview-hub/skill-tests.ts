import type { SkillTest } from "./explore.types";

/** Original practice questions. Each answer was worked out by hand, and has its reason. */
export const skillTests: SkillTest[] = [
  {
    id: "reasoning", label: "Numbers and logic", note: "Aptitude and reasoning", tone: "violet", minutes: 10,
    questions: [
      { ask: "A jacket costs ₹800 after a 20% discount. What was the price before?", options: ["₹960", "₹1,000", "₹1,020", "₹1,200"], answer: 1, why: "₹800 is 80% of the first price. 800 ÷ 0.8 = 1,000." },
      { ask: "Four people finish a job in 6 days. How long would three people take at the same speed?", options: ["4.5 days", "7 days", "8 days", "9 days"], answer: 2, why: "The job needs 4 × 6 = 24 days of work. 24 ÷ 3 = 8." },
      { ask: "Which number comes next: 3, 6, 11, 18, 27?", options: ["36", "37", "38", "40"], answer: 2, why: "The gaps are 3, 5, 7 and 9. The next gap is 11, and 27 + 11 = 38." },
      { ask: "Which day had the highest share of orders returned?", table: [["Day", "Orders", "Returned"], ["Monday", "120", "6"], ["Tuesday", "150", "12"], ["Wednesday", "200", "10"], ["Thursday", "90", "9"]], options: ["Monday", "Tuesday", "Wednesday", "Thursday"], answer: 3, why: "Thursday is 9 of 90, which is 10%. Tuesday is 8%, and Monday and Wednesday are 5%." },
      { ask: "Across all four days, how many orders were not returned?", table: [["Day", "Orders", "Returned"], ["Monday", "120", "6"], ["Tuesday", "150", "12"], ["Wednesday", "200", "10"], ["Thursday", "90", "9"]], options: ["513", "523", "533", "560"], answer: 1, why: "There were 560 orders and 37 returns. 560 − 37 = 523." },
      { ask: "Which statement must be true?", quote: "All nurses in the unit are trained in first aid. Asha is a nurse in the unit.", options: ["Asha is trained in first aid", "Asha trains the other nurses", "Only nurses are trained in first aid", "Everyone in the unit is a nurse"], answer: 0, why: "Asha belongs to a group where everyone is trained. The other statements add facts that the text doesn't give." },
      { ask: "Which code is exactly the same as RK-4087-BQ?", options: ["RK-4078-BQ", "RK-4087-BO", "RK-4087-BQ", "PK-4087-BQ"], answer: 2, why: "The others swap two digits, end in O, or start with P." },
      { ask: "How many words are wrong in this sentence?", quote: "Please recieve the documents untill Friday.", options: ["None", "One", "Two", "Three"], answer: 2, why: "“Recieve” and “untill” are misspelt. The right spellings are “receive” and “until”." },
    ],
  },
  {
    id: "digital", label: "Digital skills", note: "Everyday tools and staying safe", tone: "info", minutes: 5,
    questions: [
      { ask: "Which formula adds the numbers from A1 to A10 in a spreadsheet?", options: ["=ADD(A1,A10)", "=SUM(A1:A10)", "=TOTAL(A1-A10)", "=SUM(A1,A10)"], answer: 1, why: "The colon means every cell from A1 to A10. With a comma, only two cells are added." },
      { ask: "An email says your account will close today unless you send your password. What do you do?", options: ["Reply and ask why", "Send it quickly", "Report it and don't click anything", "Forward it to your team"], answer: 2, why: "Urgent requests for a password are a common sign of a scam. Reporting it helps to protect others too." },
      { ask: "A colleague should read your document but not change it. Which access do you give?", options: ["Viewer", "Editor", "Owner", "Commenter"], answer: 0, why: "A viewer can only read. A commenter can add notes, and an editor can change the text." },
      { ask: "An AI tool gives you a figure for your report. What do you do first?", options: ["Use it, because it looks right", "Ask the same tool if it is sure", "Round it to be safe", "Check it against the original source"], answer: 3, why: "AI tools can state wrong figures with confidence. Only the original source confirms them." },
    ],
  },
  {
    id: "work", label: "Work situations", note: "What would you do first?", tone: "teal", minutes: 5,
    questions: [
      { ask: "You notice a mistake in a report that has already gone to the client. What is the best first step?", options: ["Wait and see if they notice", "Tell your manager and suggest a corrected version", "Fix your own copy only", "Find out who made the mistake"], answer: 1, why: "It is honest, quick, and comes with a solution. Finding the cause can wait." },
      { ask: "Two managers both want their task finished today, and you can finish only one. What do you do?", options: ["Do the easier one", "Work late without telling anyone", "Tell both, and ask them to agree which comes first", "Do half of each"], answer: 2, why: "The people who own the work can choose best, and nobody gets a surprise at the end of the day." },
      { ask: "A new teammate keeps getting the same step wrong. What is the best first step?", options: ["Do the step for them", "Show them once more and ask what is unclear", "Report them", "Say nothing"], answer: 1, why: "Asking what is unclear finds the real problem, and they can do the step alone next time." },
    ],
  },
];

/** Shown so people know the format. Never scored: we don't judge personality. */
export const questionnaire = ["I plan my day before I start work.", "I like meeting new people.", "I prefer clear rules to open tasks."];
export const agreement = ["Disagree", "Neither", "Agree"];
