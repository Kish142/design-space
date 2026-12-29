export type Provider = "gmail" | "outlook";
export type Status = "applied" | "shortlisted" | "interviewing" | "offer" | "rejected";

export const statusLabel: Record<Status, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  interviewing: "Interviewing",
  offer: "Offer received",
  rejected: "Rejected",
};

export const accounts = [
  { id: "g1", provider: "gmail" as Provider, address: "sample.user@gmail.com", connected: true, lastSync: "4 minutes ago", jobEmails: 38, skipped: 412 },
  { id: "o1", provider: "outlook" as Provider, address: "sample.user@outlook.com", connected: false, lastSync: "", jobEmails: 0, skipped: 0 },
];

export type Mail = {
  id: string;
  from: string;
  subject: string;
  date: string;
  summary: string;
  signal?: { to: Status; from: Status };
  account: string;
};

export const applicationSample = {
  role: "Product Designer",
  company: "Northwind Labs",
  status: "interviewing" as Status,
  previous: "shortlisted" as Status,
};

export const mails: Mail[] = [
  {
    id: "m3",
    from: "Priya Nair · Northwind Labs",
    subject: "Interview invitation: Product Designer, round 1",
    date: "Today, 9:42 AM",
    summary: "Priya proposes a 45 minute video interview on Thursday 2 Jan, 11:00 AM IST, and asks you to confirm or suggest another time.",
    signal: { to: "interviewing", from: "shortlisted" },
    account: "sample.user@gmail.com",
  },
  {
    id: "m2",
    from: "Northwind Labs Recruiting",
    subject: "You have been shortlisted",
    date: "23 Dec, 4:10 PM",
    summary: "Your portfolio was shortlisted. The recruiter will contact you about next steps.",
    signal: { to: "shortlisted", from: "applied" },
    account: "sample.user@gmail.com",
  },
  {
    id: "m1",
    from: "Northwind Labs Recruiting",
    subject: "We received your application",
    date: "18 Dec, 11:25 AM",
    summary: "Automatic acknowledgement. No action needed.",
    account: "sample.user@gmail.com",
  },
];

export const opportunities = [
  { id: "p1", role: "UX Researcher", company: "Harbor Health", source: "Recruiter email from Dev Malhotra", date: "Today, 8:15 AM", detail: "Hybrid, Bengaluru. Recruiter asks if you are open to a conversation." },
  { id: "p2", role: "Senior Product Designer", company: "Lumen Pay", source: "Job alert in your Outlook inbox", date: "Yesterday", detail: "Remote. Matches 5 of the 7 skills in your profile." },
];

export const needsMatch = [
  { id: "n1", from: "Ananya at Orchard Systems", subject: "Quick call about your application?", candidates: ["Design Lead · Orchard Systems", "Product Designer · Orchard Cloud"] },
];
