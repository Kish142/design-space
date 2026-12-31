import type { ExploreRole, ReadyPick, RoleField, Tone } from "./explore.types";
import type { Person } from "./journey.types";
import { studioJobs } from "./studio-data";
import type { StudioJob } from "./studio.types";

export const roleFields: RoleField[] = [
  { id: "tech", label: "Technology", tone: "navy", look: "arjun", host: "Arjun" },
  { id: "data", label: "Data and finance", tone: "petrol", look: "meera", host: "Meera" },
  { id: "business", label: "Business and people", tone: "forest", look: "elena", host: "Elena" },
  { id: "sales", label: "Sales and marketing", tone: "coral", look: "kenji", host: "Kenji" },
  { id: "care", label: "Healthcare", tone: "rose", look: "zara", host: "Zara" },
  { id: "service", label: "Service and hospitality", tone: "honey", look: "kofi", host: "Kofi" },
  { id: "teach", label: "Education", tone: "olive", look: "elena", host: "Elena" },
  { id: "trade", label: "Engineering and trades", tone: "copper", look: "kofi", host: "Kofi" },
];

const everyRole: ExploreRole[] = [
  { name: "Software Engineer", field: "tech", tests: ["Problem solving", "Code quality", "Teamwork"], question: "Tell me about a bug that was hard to find. How did you find it?", sample: "Orders sometimes failed for no clear reason. I compared the failed ones, saw they all used a saved address, and repeated the steps until it broke. Then I wrote a test and fixed it." },
  { name: "Full Stack Developer", field: "tech", tests: ["System thinking", "APIs and data", "User experience"], question: "How do you decide what belongs in the browser and what belongs on the server?", sample: "I keep prices, permissions and anything private on the server. The browser handles what the user sees and quick checks on a form. I still repeat those checks on the server." },
  { name: "Web Designer", field: "tech", tests: ["Layout and type", "User needs", "Taking feedback"], question: "Show me a design you changed after feedback. What did you change?", sample: "People missed the booking button on my first version. I moved it next to the price, removed two other buttons, and tested it again with the same people." },
  { name: "Cybersecurity Analyst", field: "tech", tests: ["Spotting threats", "Staying calm", "Clear reporting"], question: "A colleague clicked a link in a fake email. What do you do first?", sample: "I would disconnect the laptop from the network and reset their password. Then I'd check who else got the email, and write down each step with the time." },

  { name: "Data Analyst", field: "data", tests: ["Checking data", "Finding causes", "Explaining results"], question: "Sales fell last week. How do you find out why?", sample: "First I'd check that the data is complete. Then I'd compare the week by region, product and channel to see where the drop is, and ask that team what changed." },
  { name: "Data Scientist", field: "data", tests: ["Choosing a method", "Testing a model", "Explaining results"], question: "Your model works well in testing but badly in real use. What do you check?", sample: "I'd compare the real data with the training data, look for information that leaked into the test, and check whether the pattern changed over time." },
  { name: "Financial Analyst", field: "data", tests: ["Forecasting", "Accuracy", "Business sense"], question: "How do you build a forecast when some of the numbers are missing?", sample: "I list what is missing, use the closest past period as a base, and write down each assumption. Then I show a low, middle and high case." },
  { name: "Accountant", field: "data", tests: ["Accuracy", "Rules and records", "Meeting deadlines"], question: "The accounts don't balance at month end. What do you do?", sample: "I check the opening balance first, then match the bank statement line by line. I look for repeated entries and swapped digits, and record what I corrected." },

  { name: "Product Manager", field: "business", tests: ["Choosing priorities", "Customer insight", "Leading without authority"], question: "Two teams want different features first. How do you decide?", sample: "I ask what customer problem each feature solves and how many people have it. Then I share the reasons with both teams and agree what we do next." },
  { name: "Project Manager", field: "business", tests: ["Planning", "Handling risk", "Communication"], question: "A project is going to be late. Who do you tell, and when?", sample: "I tell the client as soon as I'm sure, with the reason and two options: move the date or do less in the first version. Then I update the plan with the team." },
  { name: "Business Analyst", field: "business", tests: ["Asking questions", "Mapping a process", "Clear writing"], question: "How do you find out what people really need, not only what they ask for?", sample: "I watch them do the task and ask why at each step. Once, a team asked for a new report, but they needed one missing column in the old one." },
  { name: "HR Executive", field: "business", tests: ["Fairness", "Listening", "Employment rules"], question: "Two colleagues have a conflict. How do you handle it?", sample: "I talk to each person alone first and write down the facts. Then I bring them together, agree what will change, and check again after two weeks." },

  { name: "Marketing Manager", field: "sales", tests: ["Knowing the customer", "Using a budget", "Measuring results"], question: "Tell me about a campaign that didn't work. What did you learn?", sample: "We sent one message to every customer and few people replied. I split the list into new and returning customers, and wrote a different message for each." },
  { name: "Digital Marketing Specialist", field: "sales", tests: ["Search and social", "Testing ideas", "Reading numbers"], question: "Many people click your advert but nobody buys. What do you look at?", sample: "I check that the page matches the promise in the advert. Then I look at speed on a phone, the price, and where people leave." },
  { name: "Sales Executive", field: "sales", tests: ["Listening", "Handling a no", "Closing"], question: "A customer says the price is too high. What do you say?", sample: "I ask what they are comparing it with. Then I go back to the problem they told me about, and show which part of the offer solves it." },
  { name: "Account Manager", field: "sales", tests: ["Building trust", "Solving problems", "Growing an account"], question: "An important client is unhappy. How do you save the relationship?", sample: "I call them the same day, listen without defending us, and repeat the problem back. Then I agree one fix with a date and keep them updated." },

  { name: "Staff Nurse", field: "care", tests: ["Patient safety", "Working under pressure", "Compassion"], question: "A patient suddenly gets worse on your shift. What do you do?", sample: "I check airway, breathing and circulation, take observations and call for help straight away. I stay with the patient and record what I see." },
  { name: "Pharmacist", field: "care", tests: ["Accuracy", "Medicine safety", "Explaining clearly"], question: "You think a prescription has a mistake. What happens next?", sample: "I don't give the medicine yet. I check the patient's record, call the prescriber to confirm, and tell the patient why there is a short wait." },
  { name: "Physiotherapist", field: "care", tests: ["Assessment", "Motivation", "Treatment planning"], question: "A patient stops doing their exercises at home. How do you help?", sample: "I ask what gets in the way before I change anything. Then I cut the plan to two exercises that fit into their day, and we review it together." },

  { name: "Customer Service Representative", field: "service", tests: ["Patience", "Solving problems", "Clear language"], question: "Tell me about a time you helped an angry customer.", sample: "A customer's parcel was lost before a birthday. I let them finish, said sorry, and sent a new one by express. I called the next day to check it had arrived." },
  { name: "Chef", field: "service", tests: ["Food safety", "Working under pressure", "Running a team"], question: "It's the busiest hour and one cook goes home ill. What do you do?", sample: "I move to that station myself, take the two slowest dishes off the menu, and tell the front of house. Then I call out each order so nobody guesses." },
  { name: "Cabin Crew", field: "service", tests: ["Safety first", "Staying calm", "Caring for people"], question: "A passenger refuses to follow a safety instruction. How do you handle it?", sample: "I stay calm and explain the reason in one short sentence. If they still refuse, I tell the senior crew member and follow the airline's procedure." },
  { name: "Hotel Front Desk Agent", field: "service", tests: ["Welcoming guests", "Solving problems", "Accuracy"], question: "A guest arrives and their room isn't ready. What do you say?", sample: "I say sorry, give an honest time, and offer to keep their bags. I take their number so I can call them when the room is ready." },

  { name: "Primary School Teacher", field: "teach", tests: ["Lesson planning", "Managing a class", "Including every child"], question: "Some children finish early and others are stuck. What do you do?", sample: "I plan each task with a simpler start and a harder ending. Early finishers explain their method to a partner while I work with the small group." },
  { name: "College Lecturer", field: "teach", tests: ["Subject knowledge", "Clear teaching", "Fair marking"], question: "How do you teach a hard idea to someone new to the subject?", sample: "I start with an example they already know, then name the idea. I ask them to explain it back in their own words before we go further." },

  { name: "Civil Engineer", field: "trade", tests: ["Site safety", "Technical judgement", "Working with contractors"], question: "The work on site doesn't match the drawing. What do you do?", sample: "I stop that part of the work, measure and photograph it, and compare it with the latest drawing. Then I raise it with the designer before anyone continues." },
  { name: "Electrician", field: "trade", tests: ["Safe working", "Finding faults", "Explaining the work"], question: "A circuit keeps tripping. How do you find the fault?", sample: "I isolate the circuit and prove it is dead. Then I unplug everything, test the wiring, and add one item back at a time until I find the cause." },
  { name: "Warehouse Supervisor", field: "trade", tests: ["Safety", "Organising people", "Meeting targets"], question: "Your team is behind before the last lorry leaves. What do you do?", sample: "I move people to the orders that must go on that lorry and keep the walkways clear. Then I tell transport early what may not make it." },

  { name: "Software Engineering Intern", field: "tech", tests: ["Coding basics", "Willing to learn", "Asking for help"], question: "Tell me about a project you built. Which part was hardest?", sample: "I built a timetable app for my college. Saving changes without internet was hardest. I read the guide, tried a small example first, and then added it to the app." },
  { name: "Marketing Intern", field: "sales", tests: ["Writing clearly", "Curiosity", "Organisation"], question: "Which advert did you notice this month, and why did it work?", sample: "A bus advert for a bank had only five words. I could read it before the bus moved, and it answered a question I really had." },
  { name: "Finance Intern", field: "data", tests: ["Accuracy", "Spreadsheets", "Willing to learn"], question: "How do you make sure a spreadsheet has no mistakes?", sample: "I add the total in two ways and compare. Then I check the largest and smallest numbers, because a typing mistake often shows there." },
  { name: "HR Intern", field: "business", tests: ["Keeping things private", "Organisation", "Kind communication"], question: "A colleague asks you what someone else earns. What do you say?", sample: "I tell them politely that I can't share it, because it is private. If they have a question about their own pay, I tell them who can help." },
  { name: "Lab Technician", field: "care", tests: ["Accuracy", "Following a process", "Safety"], question: "A test result looks wrong. What do you do before you send it?", sample: "I check the label and the machine first, then run the sample again. If it still looks unusual, I ask a senior colleague before I send anything." },
  { name: "Care Assistant", field: "care", tests: ["Kindness", "Respect", "Noticing changes"], question: "Someone you care for refuses a meal. What do you do?", sample: "I ask why, offer something else, and try again a little later. I write it down and tell the nurse, because it may be a sign that they are unwell." },
  { name: "Event Coordinator", field: "service", tests: ["Planning", "Working with suppliers", "Staying calm"], question: "The sound system fails ten minutes before the event. What do you do?", sample: "I call the technician, ask the host to welcome people while we fix it, and bring in the small spare speaker in case we need it." },
  { name: "Teaching Assistant", field: "teach", tests: ["Patience", "Supporting a teacher", "Encouraging children"], question: "A child says, 'I can't do this.' How do you help?", sample: "I ask them to show me the part they can do. Then we do one small step together, and they try the next one alone." },
  { name: "Corporate Trainer", field: "teach", tests: ["Explaining clearly", "Holding attention", "Checking learning"], question: "Half the room is looking at their phones. What do you change?", sample: "I stop talking and give them a short task in pairs, using a problem from their own work. Then we compare answers." },
  { name: "School Counsellor", field: "teach", tests: ["Listening", "Keeping children safe", "Working with families"], question: "A student tells you something worrying and asks you to keep it secret. What do you say?", sample: "I thank them for telling me, and explain that I must share it if someone could be hurt. Then I follow the school's safety steps the same day." },
  { name: "Maintenance Technician", field: "trade", tests: ["Finding faults", "Safe working", "Preventing problems"], question: "A machine stops for the third time this week. What do you do differently?", sample: "I stop fixing only the symptom. I check the repair notes for a pattern, find the worn part, and add it to the regular checks." },
  { name: "Delivery Driver", field: "trade", tests: ["Road safety", "Planning a route", "Customer care"], question: "You are running late with ten deliveries left. What do you do?", sample: "I don't drive faster. I tell the office, change the order to save time, and make sure the urgent parcels arrive first." },
];
/** A mix of professions comes first. */
const first = ["Staff Nurse", "Software Engineer", "Chef", "Marketing Manager", "Primary School Teacher", "Data Analyst", "Civil Engineer", "Customer Service Representative", "Accountant", "Web Designer", "Pharmacist", "Product Manager"];
const rank = (role: ExploreRole) => { const place = first.indexOf(role.name); return place < 0 ? first.length : place; };
export const roles = [...everyRole].sort((a, b) => rank(a) - rank(b));

/** Any job title works, even when it isn't in the list. */
export const ownRole = (name: string): ExploreRole => ({
  name, field: "own", tests: ["Knowing the job", "Solving problems", "Working with people"],
  question: "Tell me about a difficult day at work. What did you do?",
  sample: "Two urgent jobs came in at the same time. I asked which one could wait, finished the other first, and told both people when to expect their work.",
});
export const fieldOf = (role: ExploreRole): RoleField => roleFields.find(field => field.id === role.field) ?? { id: "own", label: "Your own role", tone: "navy", look: "zara", host: "Zara" };

/** Filters are the fields, plus two that cut across them. */
export const roleFilters: { id: string; label: string; tone?: Tone; test: (role: ExploreRole) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  ...roleFields.map(field => ({ id: field.id, label: field.label, tone: field.tone, test: (role: ExploreRole) => role.field === field.id })),
  { id: "first", label: "First jobs", test: role => role.name.endsWith("Intern") },
];
export const industries: { id: string; label: string; tone: Tone; companies: string[] }[] = [
  { id: "tech", label: "Software", tone: "navy", companies: ["Adobe", "Google", "LinkedIn", "Microsoft", "NVIDIA", "Zendesk", "Zoho"] },
  { id: "services", label: "IT services", tone: "petrol", companies: ["Accenture", "Capgemini", "Cognizant", "HCLTech", "Infosys", "TCS", "Wipro"] },
  { id: "shop", label: "Shopping and food", tone: "honey", companies: ["Amazon", "Flipkart", "Meesho", "Nykaa", "Swiggy", "Walmart"] },
  { id: "travel", label: "Travel and hotels", tone: "olive", companies: ["Airbnb", "IndiGo", "Marriott", "Ola"] },
  { id: "money", label: "Banks and money", tone: "forest", companies: ["CRED", "HDFC Bank", "JPMorgan Chase"] },
  { id: "health", label: "Healthcare", tone: "rose", companies: ["Apollo Hospitals", "Johnson & Johnson", "Max Healthcare"] },
  { id: "build", label: "Engineering", tone: "copper", companies: ["Ather Energy", "Larsen & Toubro", "Tata Steel"] },
  { id: "media", label: "Media", tone: "coral", companies: ["Netflix", "Pinterest"] },
];
export const companies = industries.flatMap(({ companies: names, ...industry }) => names.map(name => ({ name, industry }))).sort((a, b) => a.name.localeCompare(b.name));
export const monogram = (name: string) => { const words = name.split(/[\s&]+/).filter(Boolean); return words.length > 1 ? `${words[0][0]}${words[1][0]}` : name.slice(0, 2); };

/** Job titles and opening questions that fit any profession. */
const anyJob: Record<string, [string, string?]> = {
  hr: ["Recruiter"], lead: ["Hiring manager"], peer: ["Future teammate"],
  senior: ["Senior colleague", "What would you do differently in your last job?"], design: ["Partner team", "When did you disagree with another team, and why?"], director: ["Director", "What would you change in your first three months?"],
  architect: ["Department head", "How does your work help the rest of the team?"], quality: ["Quality lead", "How do you check your own work?"], founder: ["Business owner", "You have two weeks. What do you do first?"], customer: ["Customer", "How would you explain a mistake to me?"],
  "ai-arjun": ["Keeps asking why", "Why did you do it that way, and not another way?"], "ai-meera": ["Asks for proof", "You said it went well. What showed you that?"], "ai-kofi": ["Shows you other views", "How would your customer or colleague see that decision?"],
  "ai-elena": ["Covers the whole job ad", "Which part of this job have you already done?"], "ai-kenji": ["Quick, short questions", "In one sentence, what are you best at?"], "ai-zara": ["Slow, with time to think", "Take your time. What work are you proud of?"],
};

/** A complete interview for the chosen role and company, so every role can be practised. */
export function interviewFor({ role, company }: ReadyPick, cast: Person[]): { job: StudioJob; people: Person[] } {
  const why = company ? `Why do you want to work at ${company}?` : "Why do you want this job?";
  const moments: StudioJob["moments"] = [
    { id: "intro", label: "Introduction", weight: 2, seatId: "hr", question: "Tell me about yourself and the work you do now.", sample: "I've done this kind of work for three years. I like helping people and solving problems, and now I want a role where I can take on more.", rating: 4.1, pace: 141, camera: 78, good: "You were short and clear.", next: "Add one result you are proud of.", followUp: { ask: "What do you want to take on more of?", sample: "I'd like to train new people, because I already help the new starters in my team." } },
    { id: "why", label: company ? `Why ${company}` : "Why this job", weight: 2, seatId: "peer", question: why, sample: "I, um, think the work fits what I'm good at, and I'd like to learn from an experienced team.", rating: 3.3, pace: 164, camera: 66, good: "You linked the job to your strengths.", next: "Name one thing you read about them, so the answer fits only this employer.", followUp: { ask: "What did you read about us before today?", sample: "I read about your main customers and the newest thing you offer, and it matches the work I enjoy." } },
    { id: "work", label: role.tests[0], weight: 4, seatId: "lead", question: role.question, sample: role.sample, rating: 4.4, pace: 146, camera: 75, good: "You explained your actions in order.", next: "End with what changed because of you, and add a number if you have one.", followUp: { ask: "Which of those steps matters most, and why?", sample: "The first one. If I get that wrong, every later step takes longer." } },
    { id: "questions", label: "Your questions", weight: 1, seatId: "hr", question: "What would you like to ask us?", sample: "What would a good first three months look like, and who would I work with most?", rating: 4.2, pace: 135, camera: 80, good: "Both questions show interest in the work.", next: "Ask about something they said earlier." },
  ];
  const people = cast.map(person => { const [job, asks] = anyJob[person.id] ?? [person.job]; return { ...person, job, asks: asks ?? moments.find(moment => moment.seatId === person.id)?.question ?? person.asks }; }).map(person => person.id === `ai-${fieldOf(role).look}` ? { ...person, asks: role.question } : person);
  return { people, job: { ...studioJobs[0], role: role.name, place: company || "Any company", round: "Practice interview", seats: people, moments } };
}
