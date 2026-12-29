import type { Conversation, Draft, Kind, Outcome, Provider, Stage } from "./mail.types";

/* Fictional sample mail. */

/** A made-up logo, to show how a company image looks. */
const orbitLogo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' fill='%231f3a5f'/%3E%3Cellipse cx='24' cy='24' rx='16' ry='7' transform='rotate(-35 24 24)' fill='none' stroke='%23fff' stroke-width='3'/%3E%3Ccircle cx='24' cy='24' r='5.5' fill='%23ffb547'/%3E%3C/svg%3E";

export const stageLabel: Record<Stage, string> = {
  applied: "Applied", shortlisted: "Shortlisted", interviewing: "Interviewing", offer: "Offer received", rejected: "Rejected",
};
export const stageOrder: Stage[] = ["applied", "shortlisted", "interviewing", "offer", "rejected"];
export const kindLabel: Record<Kind, string> = {
  interview: "Interview", shortlisted: "Shortlisted", opportunity: "Opportunity", offer: "Offer", received: "Confirmation", assessment: "Assessment", question: "Question", rejected: "Rejected",
};

export const mailAccounts: Record<Provider, { name: string; address: string; url: string }> = {
  gmail: { name: "Gmail", address: "alex.morgan@example.com", url: "https://mail.google.com" },
  outlook: { name: "Outlook", address: "alex.m@example.net", url: "https://outlook.live.com" },
};

/** Same message in three tones: greeting, body and sign-off change, facts do not. */
const draft = (name: string, friendly: string, formal: string, short: string): Draft => ({
  friendly: `Hi ${name},\n\n${friendly}\n\nBest,\nAlex Morgan`,
  formal: `Dear ${name},\n\n${formal}\n\nKind regards,\nAlex Morgan`,
  short: `Hi ${name},\n\n${short}\n\nThanks,\nAlex Morgan`,
});

export const conversations: Conversation[] = [
  {
    id: "northstar", kind: "interview", company: "Northstar Labs", initials: "NL", role: "Business Analyst", provider: "gmail",
    sender: "Neha Rao", senderInitials: "NR", senderRole: "Talent partner", address: "neha@northstarlabs.example",
    subject: "Interview invitation", day: "Today", time: "10:32 AM", action: "Pick a time", starred: true,
    body: ["Hi Alex,",
      { before: "Thank you for your application. ", evidence: "We would like to invite you to an interview", after: " for the Business Analyst role with Karan, who leads our analytics team." },
      "It takes 45 minutes on Google Meet. Karan will ask about a project where your analysis changed a decision, so please bring one example. We can do Monday at 11:00 AM, Tuesday at 3:00 PM or Thursday at 10:00 AM.",
      "Best regards,\nNeha Rao"],
    job: { location: "Bengaluru", mode: "Hybrid", applied: "14 October", source: "LinkedIn" },
    facts: [{ label: "Length", value: "45 minutes" }, { label: "Where", value: "Google Meet" }, { label: "With", value: "Karan, team lead" }],
    stage: "interviewing", move: { from: "shortlisted", to: "interviewing" },
    slots: [{ day: "Mon", date: "2", time: "11:00 AM", label: "Monday 2 November at 11:00 AM" }, { day: "Tue", date: "3", time: "3:00 PM", label: "Tuesday 3 November at 3:00 PM" }, { day: "Thu", date: "5", time: "10:00 AM", label: "Thursday 5 November at 10:00 AM" }],
    draft: draft("Neha", "Thank you for the invitation. {slot} works well for me, and I am looking forward to meeting Karan.\n\nCould you send the Google Meet link when it is ready?", "Thank you for inviting me to interview for the Business Analyst role. I confirm my availability on {slot}.\n\nPlease share the meeting link when convenient.", "{slot} works for me. Please send the link when it is ready."),
  },
  {
    id: "vertex", kind: "shortlisted", company: "Vertex Retail", initials: "VR", role: "Operations Manager", provider: "outlook",
    sender: "Vertex Careers", senderInitials: "VC", senderRole: "Hiring team", address: "careers@vertexretail.example",
    subject: "Your application has been shortlisted", day: "Today", time: "9:15 AM",
    body: ["Hello Alex,",
      { before: "We have finished the first review for the Operations Manager role and ", evidence: "your application has been shortlisted", after: "." },
      "A recruiter will call you this week to talk about your experience running store operations and to explain the next round. You do not need to do anything until then.",
      "Regards,\nVertex Careers"],
    job: { location: "Hyderabad", mode: "On-site", applied: "12 October", source: "Company website" },
    facts: [{ label: "Next round", value: "Recruiter call" }, { label: "Expected", value: "This week" }, { label: "They will ask", value: "Store operations" }],
    stage: "shortlisted", move: { from: "applied", to: "shortlisted" },
  },
  {
    id: "meridian", kind: "opportunity", company: "Meridian Studio", initials: "MS", role: "Marketing Specialist", provider: "gmail",
    sender: "Riya Patel", senderInitials: "RP", senderRole: "Recruiter", address: "careers@meridianstudio.example",
    subject: "A new opportunity for you", day: "Today", time: "8:40 AM", action: "Review job",
    body: ["Hi Alex,",
      { before: "", evidence: "We are looking for a Marketing Specialist", after: " to join our Bengaluru team. Your experience looks relevant to this hybrid position." },
      "You would plan campaigns, write content and report results in Google Analytics. You can apply on our careers page, or reply if you would like to learn more first.",
      "Best regards,\nRiya Patel\nMeridian Studio"],
    job: { location: "Bengaluru", mode: "Hybrid" },
    facts: [{ label: "Location", value: "Bengaluru" }, { label: "Work mode", value: "Hybrid" }, { label: "Source", value: "Recruiter message" }],
    draft: draft("Riya", "Thank you for getting in touch. The Marketing Specialist role sounds interesting and I would like to hear more.\n\nCould you share the job description and a good time to talk?", "Thank you for contacting me about the Marketing Specialist role. I would be glad to learn more.\n\nPlease share the job description and a suitable time for a call.", "I would like to learn more. Could you share the job description?"),
  },
  {
    id: "atlas", kind: "offer", company: "Atlas Logistics", initials: "AL", role: "Supply Chain Analyst", provider: "gmail",
    sender: "Daniel George", senderInitials: "DG", senderRole: "HR manager", address: "daniel@atlaslogistics.example",
    subject: "Offer letter for your review", day: "Yesterday", time: "5:12 PM", action: "Reply by 5 Nov", unread: true, starred: true,
    body: ["Hi Alex,",
      { before: "The team enjoyed meeting you, and ", evidence: "we are pleased to offer you the Supply Chain Analyst role", after: ". Your offer letter is attached with full pay and benefit details." },
      "The start date is 1 December in our Chennai office. Please let us know your decision by Thursday 5 November. Call me any time if something in the letter is unclear.",
      "Warm regards,\nDaniel George"],
    job: { location: "Chennai", mode: "On-site", applied: "21 September", source: "Referral" },
    facts: [{ label: "Start date", value: "1 December" }, { label: "Location", value: "Chennai" }, { label: "Reply by", value: "Thu 5 November" }],
    stage: "offer", move: { from: "interviewing", to: "offer" },
    draft: draft("Daniel", "Thank you, this is wonderful news. I am reading the offer letter now and will share my decision by Thursday 5 November.\n\nCould we have a short call before then? I have a few questions.", "Thank you for offering me the Supply Chain Analyst role. I am reviewing the letter and will confirm my decision by Thursday 5 November.\n\nI would appreciate a short call before then to discuss a few questions.", "Thank you for the offer. I will reply by Thursday 5 November. Could we have a short call before then?"),
  },
  {
    id: "cloudline", kind: "received", company: "Cloudline Systems", initials: "CS", role: "Data Analyst", provider: "outlook",
    sender: "Cloudline Hiring", senderInitials: "CH", senderRole: "Careers portal", address: "no-reply@cloudline.example",
    subject: "Application received", day: "Yesterday", time: "2:05 PM",
    body: ["Hello Alex,", { before: "Thank you for applying. ", evidence: "We have received your application", after: " for the Data Analyst role." }, "Our team reviews every application and usually replies within two weeks.", "Cloudline Hiring"],
    job: { location: "Pune", mode: "Remote", applied: "28 October", source: "Company website" },
    facts: [{ label: "Reply expected", value: "By 11 November" }, { label: "Sent from", value: "Careers portal" }],
    stage: "applied",
  },
  {
    id: "harbor", kind: "assessment", company: "Harbor Health", initials: "HH", role: "Program Coordinator", provider: "gmail",
    sender: "Dev Malik", senderInitials: "DM", senderRole: "Recruiter", address: "dev@harborhealth.example",
    subject: "Your online assessment", day: "Earlier this week", time: "Tue", action: "Finish by 1 Nov",
    body: ["Hi Alex,", { before: "As the next step, ", evidence: "please complete a short online assessment", after: ". It has a scheduling exercise and a report to summarise." }, "It takes about 40 minutes and you can start it once. The link in this email closes on Sunday 1 November at midnight.", "Thanks,\nDev Malik"],
    job: { location: "Bengaluru", mode: "On-site", applied: "15 October", source: "Job portal" },
    facts: [{ label: "Length", value: "40 minutes" }, { label: "Attempts", value: "One" }, { label: "Closes", value: "Sun 1 November" }],
    stage: "shortlisted", move: { from: "applied", to: "shortlisted" },
  },
  {
    id: "orbit", kind: "question", company: "Orbit Works", initials: "OW", logo: orbitLogo, role: "Two applications", provider: "gmail",
    sender: "Orbit Hiring", senderInitials: "OH", senderRole: "Hiring team", address: "hiring@orbitworks.example",
    subject: "A question about your application", day: "Earlier this week", time: "Tue", action: "Choose the job",
    body: ["Hello Alex,", { before: "Thank you for applying. Before we move ahead, ", evidence: "could you tell us your notice period", after: " and whether you can work from our Pune office twice a week?" }, "Regards,\nOrbit Hiring"],
    facts: [{ label: "They ask for", value: "Notice period" }, { label: "Also", value: "Two days in Pune" }],
    candidates: [{ id: "ops", role: "Operations Coordinator", best: true, job: { location: "Pune", mode: "Hybrid", applied: "16 October", source: "LinkedIn" } }, { id: "office", role: "Office Manager", job: { location: "Mumbai", mode: "On-site", applied: "9 October", source: "Job portal" } }],
    draft: draft("Hiring Team", "Thank you for the update. My notice period is [add notice period], and I can work from the Pune office twice a week.", "Thank you for considering my application. My notice period is [add notice period]. I am able to work from the Pune office twice a week.", "My notice period is [add notice period]. Two days a week in Pune works for me."),
  },
  {
    id: "innova", kind: "rejected", company: "Innova Group", initials: "IG", role: "Customer Success Manager", provider: "outlook",
    sender: "Innova Careers", senderInitials: "IC", senderRole: "Careers portal", address: "careers@innovagroup.example",
    subject: "Update on your application", day: "Earlier this week", time: "Mon",
    body: ["Dear Alex,", { before: "Thank you for your interest in the Customer Success Manager role. After careful review, ", evidence: "we have decided not to move forward", after: " with your application." }, "We will keep your details for future openings and wish you well in your search.", "Innova Careers"],
    job: { location: "Mumbai", mode: "Hybrid", applied: "8 October", source: "LinkedIn" },
    facts: [{ label: "Reason given", value: "None" }, { label: "Keeps your details", value: "Yes" }],
    stage: "rejected", move: { from: "applied", to: "rejected" },
  },
];

export const matchedTo = (item: Conversation, outcome?: Outcome) => item.candidates?.find(c => outcome?.settled === `Matched to ${c.role}`);

/** The one thing left to do, or nothing once it is answered. */
export function openAction(item: Conversation, outcome?: Outcome) {
  if (outcome?.sent) return undefined;
  if (item.candidates && outcome?.settled) return "Answer them";
  return outcome?.settled ? undefined : item.action;
}
