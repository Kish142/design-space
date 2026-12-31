import type { AssessmentGroup } from "./explore.types";

const returns = [["Day", "Orders", "Returned"], ["Monday", "120", "6"], ["Tuesday", "150", "12"], ["Wednesday", "200", "10"], ["Thursday", "90", "9"]];

/** Original practice questions. Each answer was worked out by hand, and has its reason. */
export const assessmentGroups: AssessmentGroup[] = [
  { id: "aptitude", label: "Aptitude and reasoning", note: "Numbers, logic, and reading data with care.", tests: [
    { id: "numbers", label: "Numbers test", topic: "Numbers", minutes: 8, questions: [
      { ask: "A jacket costs ₹800 after a 20% discount. What was the price before?", options: ["₹960", "₹1,000", "₹1,020", "₹1,200"], answer: 1, why: "₹800 is 80% of the first price. 800 ÷ 0.8 = 1,000." },
      { ask: "Four people finish a job in 6 days. How long would three people take at the same speed?", options: ["4.5 days", "7 days", "8 days", "9 days"], answer: 2, why: "The job needs 4 × 6 = 24 days of work. 24 ÷ 3 = 8." },
      { ask: "A train travels 180 km in 2 hours 30 minutes. What is its average speed?", options: ["72 km/h", "75 km/h", "78 km/h", "90 km/h"], answer: 0, why: "2 hours 30 minutes is 2.5 hours. 180 ÷ 2.5 = 72." },
      { ask: "Tea and milk are mixed 3 to 2. How much milk is in 500 ml?", options: ["150 ml", "200 ml", "250 ml", "300 ml"], answer: 1, why: "There are 5 parts, so one part is 100 ml. Milk is 2 parts, which is 200 ml." },
      { ask: "A salary of ₹40,000 rises by 10%, and then by 5%. What is it now?", options: ["₹46,000", "₹46,100", "₹46,150", "₹46,200"], answer: 3, why: "40,000 + 10% = 44,000. Then 44,000 + 5% = 46,200." },
    ] },
    { id: "logic", label: "Logic test", topic: "Logic", minutes: 7, questions: [
      { ask: "Which number comes next: 3, 6, 11, 18, 27?", options: ["36", "37", "38", "40"], answer: 2, why: "The gaps are 3, 5, 7 and 9. The next gap is 11, and 27 + 11 = 38." },
      { ask: "Which statement must be true?", quote: "All nurses in the unit are trained in first aid. Asha is a nurse in the unit.", options: ["Asha is trained in first aid", "Asha trains the other nurses", "Only nurses are trained in first aid", "Everyone in the unit is a nurse"], answer: 0, why: "Asha belongs to a group where everyone is trained. The other statements add facts that the text doesn't give." },
      { ask: "Which number doesn't belong: 16, 25, 36, 48, 64?", options: ["16", "36", "48", "64"], answer: 2, why: "The others are a number times itself, like 4 × 4 = 16. 48 is not." },
      { ask: "Who sits in the middle?", quote: "Ravi, Meena and Sam sit in one row. Ravi is to the left of Meena. Meena is to the left of Sam.", options: ["Ravi", "Meena", "Sam", "It isn't possible to know"], answer: 1, why: "Ravi is left of Meena and Meena is left of Sam, so Meena is between them." },
      { ask: "What must be true about this order?", quote: "Every order over ₹500 has free delivery. This order didn't have free delivery.", options: ["It was ₹500 or less", "It was late", "It was more than ₹500", "It was cancelled"], answer: 0, why: "Any order over ₹500 would have free delivery. This one didn't, so it can't be over ₹500." },
    ] },
    { id: "data", label: "Data and detail test", topic: "Data and detail", minutes: 8, questions: [
      { ask: "Which day had the highest share of orders returned?", table: returns, options: ["Monday", "Tuesday", "Wednesday", "Thursday"], answer: 3, why: "Thursday is 9 of 90, which is 10%. Tuesday is 8%, and Monday and Wednesday are 5%." },
      { ask: "Across all four days, how many orders were not returned?", table: returns, options: ["513", "523", "533", "560"], answer: 1, why: "There were 560 orders and 37 returns. 560 − 37 = 523." },
      { ask: "Which code is exactly the same as RK-4087-BQ?", options: ["RK-4078-BQ", "RK-4087-BO", "RK-4087-BQ", "PK-4087-BQ"], answer: 2, why: "The others swap two digits, end in O, or start with P." },
      { ask: "How many words are wrong in this sentence?", quote: "Please recieve the documents untill Friday.", options: ["None", "One", "Two", "Three"], answer: 2, why: "“Recieve” and “untill” are misspelt. The right spellings are “receive” and “until”." },
      { ask: "An invoice from 5 March must be paid 30 days later. What is the date?", options: ["3 April", "4 April", "5 April", "6 April"], answer: 1, why: "March has 31 days. 26 days after 5 March is 31 March, and 4 more days is 4 April." },
    ] },
  ] },
  { id: "workplace", label: "Workplace situations", note: "Choose the best first step at work.", tests: [
    { id: "situations", label: "Everyday problems test", topic: "Problems", minutes: 6, questions: [
      { ask: "You notice a mistake in a report that has already gone to the client. What is the best first step?", options: ["Wait and see if they notice", "Tell your manager and suggest a corrected version", "Fix your own copy only", "Find out who made the mistake"], answer: 1, why: "It is honest, quick, and comes with a solution. Finding the cause can wait." },
      { ask: "Two managers both want their task finished today, and you can finish only one. What do you do?", options: ["Do the easier one", "Work late without telling anyone", "Tell both, and ask them to agree which comes first", "Do half of each"], answer: 2, why: "The people who own the work can choose best, and nobody gets a surprise at the end of the day." },
      { ask: "You know today that you will miss Friday's deadline. What do you do?", options: ["Tell your manager now and suggest a new date", "Tell your manager on Friday", "Say nothing and work faster", "Send unfinished work on Friday"], answer: 0, why: "An early warning gives everyone time to change the plan." },
      { ask: "A new teammate keeps getting the same step wrong. What is the best first step?", options: ["Do the step for them", "Report them", "Say nothing", "Show them once more and ask what is unclear"], answer: 3, why: "Asking what is unclear finds the real problem, and they can do the step alone next time." },
    ] },
    { id: "customers", label: "Customer test", topic: "Customers", minutes: 6, questions: [
      { ask: "A customer is shouting about a late order. What do you do first?", options: ["Explain the rules", "Let them finish, then repeat the problem back", "Ask them to call later", "Offer a refund at once"], answer: 1, why: "People calm down when they feel heard. You also make sure that you solve the right problem." },
      { ask: "A customer asks something you don't know. What do you say?", options: ["Give your best guess", "Tell them to look online", "Say you will find out, and when you will reply", "Change the subject"], answer: 2, why: "It is honest, and the customer knows what happens next." },
      { ask: "A customer wants something your company doesn't allow. What do you do?", options: ["Explain why, and offer what you can do", "Say no and end the call", "Do it anyway", "Say the rule is silly"], answer: 0, why: "The customer gets a clear answer and still leaves with an option." },
      { ask: "You told a customer the wrong price. What do you do?", options: ["Hope they forget", "Blame the website", "Wait until they pay", "Correct it quickly, say sorry, and explain what happens next"], answer: 3, why: "A quick correction keeps trust. Waiting makes the problem bigger." },
    ] },
    { id: "team", label: "Teamwork test", topic: "Teamwork", minutes: 4, questions: [
      { ask: "You disagree with a plan in a meeting. What is the most useful thing to do?", options: ["Stay quiet and complain later", "Give your reason and suggest another option", "Say it will never work", "Leave the meeting"], answer: 1, why: "A reason and an option help the group to decide. A complaint later is too late." },
      { ask: "A quiet colleague hasn't spoken in the meeting. What do you do?", options: ["Invite their view, without pressure", "Speak for them", "Ignore it", "Tell them to talk more"], answer: 0, why: "An open invitation gives them space, and the team hears an idea it might miss." },
      { ask: "Your manager thanks you for work that a colleague mostly did. What do you say?", options: ["Thank you", "Nothing, and tell your colleague later", "Say who did the work", "Say it was easy"], answer: 2, why: "Naming your colleague is fair, and it builds trust in the team." },
    ] },
  ] },
  { id: "psychometric", label: "Psychometric assessment", note: "See what these questionnaires look like. ResKit never scores your personality.", tests: [
    { id: "style", label: "Work style questionnaire", topic: "Work style", minutes: 3, statements: ["I plan my day before I start work.", "I prefer clear rules to open tasks.", "I like to finish one task before I start another.", "I decide quickly."] },
    { id: "people", label: "Working with people questionnaire", topic: "People", minutes: 3, statements: ["I like meeting new people.", "I say what I think in meetings.", "I prefer to work alone.", "I ask for help early."] },
    { id: "values", label: "Values at work questionnaire", topic: "Values", minutes: 3, statements: ["Learning matters more to me than pay.", "I want to know why a task matters.", "I like work that changes every week.", "A steady job is important to me."] },
  ] },
  { id: "digital", label: "Digital skills", note: "Everyday tools, staying safe online, and working with AI.", tests: [
    { id: "tools", label: "Office tools test", topic: "Office tools", minutes: 5, questions: [
      { ask: "Which formula adds the numbers from A1 to A10 in a spreadsheet?", options: ["=ADD(A1,A10)", "=SUM(A1:A10)", "=TOTAL(A1-A10)", "=SUM(A1,A10)"], answer: 1, why: "The colon means every cell from A1 to A10. With a comma, only two cells are added." },
      { ask: "A colleague should read your document but not change it. Which access do you give?", options: ["Viewer", "Editor", "Owner", "Commenter"], answer: 0, why: "A viewer can only read. A commenter can add notes, and an editor can change the text." },
      { ask: "Which chart best shows how sales changed over twelve months?", options: ["Pie chart", "Table of totals", "Line chart", "Map"], answer: 2, why: "A line shows the direction of change over time. A pie chart shows parts of one total." },
      { ask: "You must send one letter to 200 people, each with their own name. What do you use?", options: ["Copy and paste", "A group chat", "One email with all names in it", "Mail merge"], answer: 3, why: "Mail merge fills in each name from a list, so there is less work and fewer mistakes." },
    ] },
    { id: "safety", label: "Staying safe online test", topic: "Online safety", minutes: 5, questions: [
      { ask: "An email says your account will close today unless you send your password. What do you do?", options: ["Reply and ask why", "Send it quickly", "Report it and don't click anything", "Forward it to your team"], answer: 2, why: "Urgent requests for a password are a common sign of a scam. Reporting it helps to protect others too." },
      { ask: "Which password habit is safest?", options: ["One strong password for everything", "A long, different password for each account", "Your birthday with a symbol", "A short password that you change often"], answer: 1, why: "If one site is attacked, your other accounts stay safe. A password manager can remember them for you." },
      { ask: "What does two-step sign-in do?", options: ["Asks for a second proof that it is you", "Makes you type the password twice", "Signs in two people", "Hides your email address"], answer: 0, why: "A stolen password alone is then not enough to get in." },
      { ask: "You find a USB stick in the office car park. What do you do?", options: ["Plug it in to find the owner", "Give it to a friend", "Use it for your own files", "Give it to the IT team without plugging it in"], answer: 3, why: "An unknown stick can carry harmful software. The IT team can check it safely." },
    ] },
    { id: "ai", label: "Working with AI test", topic: "AI tools", minutes: 4, questions: [
      { ask: "An AI tool gives you a figure for your report. What do you do first?", options: ["Use it, because it looks right", "Ask the same tool if it is sure", "Round it to be safe", "Check it against the original source"], answer: 3, why: "AI tools can state wrong figures with confidence. Only the original source confirms them." },
      { ask: "What should you not paste into a public AI tool?", options: ["A question about grammar", "A customer's private details", "A recipe", "Text from your own public website"], answer: 1, why: "You can't control where private details go after you share them. Follow your company's rules." },
      { ask: "Which request will give the most useful answer?", options: ["“Write something good.”", "“Make it better.”", "“Write a 100-word reply to a customer whose order is late. Be polite.”", "“Help.”"], answer: 2, why: "It gives the task, the reader, the length and the tone." },
    ] },
  ] },
];
export const agreement = ["Disagree", "Neither", "Agree"];
