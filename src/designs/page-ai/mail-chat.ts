import { kindLabel, matchedTo, openAction } from "../career-inbox/mail-data";
import type { Conversation, Outcome } from "../career-inbox/mail.types";
import type { MailAssistantApi } from "../career-inbox/pages/MailPage";
import { plural } from "./job-chat";
import { preview } from "./page-chat";
import type { ChatTopic, Reply } from "./page-chat";

const factsOf = (item: Conversation) => item.facts.map(({ label, value }) => `${label}: ${value}`);
const factOf = (item: Conversation, name: string) => item.facts.find(({ label }) => label === name)?.value ?? "";

/** What the email asks from the user, in plain words. */
function todo(item: Conversation, outcome?: Outcome): Reply {
  if (outcome?.sent) return { text: `Nothing now. You already replied to ${item.sender}.` };
  const first = item.sender.split(" ")[0];
  switch (item.kind) {
    case "interview": return { text: `Pick a time and reply to ${first}. These are the details:`, points: factsOf(item) };
    case "offer": return { text: "Read the offer letter, then send your answer. Check these first:", points: factsOf(item) };
    case "assessment": return { text: "Finish the online assessment. Start it when you have time, because you get one attempt.", points: factsOf(item) };
    case "opportunity": return { text: outcome?.settled ? "Nothing now. You already decided about this job." : "Decide if you want this job. You can apply, or reply to learn more.", points: outcome?.settled ? undefined : factsOf(item) };
    case "question": return { text: matchedTo(item, outcome) || outcome?.settled ? "Answer their question. They want to know:" : "Choose which job this is about, then answer them. They want to know:", points: ["Your notice period", "If you can work from Pune two days a week"] };
    case "shortlisted": return { text: "Nothing yet. A recruiter will call you this week. They will ask about store operations." };
    case "received": return { text: `Nothing now. They have your application. Reply expected: ${factOf(item, "Reply expected").toLowerCase()}.` };
    case "rejected": return { text: "Nothing. They closed this application, and ResKit already updated its status." };
  }
}

/** The same rule as the reply box under the email. */
const canReply = (item: Conversation, outcome?: Outcome) => !!item.draft && !outcome?.sent && (!item.candidates || !!outcome?.settled) && outcome?.settled !== "Dismissed";

export function mailTopic({ item, items, outcomes, slot }: MailAssistantApi): ChatTopic {
  const outcome = outcomes[item.id];
  const waiting = items.filter(other => other.id !== item.id && openAction(other, outcomes[other.id]));
  const reply = item.draft?.friendly.replaceAll("{slot}", slot?.label ?? "");
  const gap = reply?.match(/\[add ([^\]]+)\]/)?.[1];
  return {
    title: `${kindLabel[item.kind]}, ${item.company}`, noun: "email", heading: "How can I help with this email?", reading: "Reading this email",
    suggestions: [
      { question: "What do I need to do?", note: openAction(item, outcome) ?? "Nothing is waiting" },
      ...(canReply(item, outcome) ? [{ question: "Write a reply", note: `To ${item.sender}` }] : []),
      { question: "What else needs me?", note: plural(waiting.length, "other email", "other emails") },
    ],
    replyTo: question => {
      const q = question.toLowerCase();
      if (/else|other|inbox/.test(q)) return waiting.length ? { text: "These emails are waiting for you:", rows: waiting.slice(0, 4).map(other => ({ id: other.id, label: `${other.company}: ${other.subject}`, note: openAction(other, outcomes[other.id]) ?? "" })) } : { text: "Nothing else. No other email is waiting for you." };
      if (/reply|write|answer/.test(q)) return canReply(item, outcome) && reply
        ? { text: gap ? `Here's a reply. I don't know your ${gap}, so add it before you send.` : slot ? `Here's a reply that accepts ${slot.label}. You can pick another time in the reply box.` : "Here's a reply you can send.", letter: reply }
        : { text: outcome?.sent ? `You already replied to ${item.sender}.` : item.candidates && !outcome?.settled ? "Choose which job this email is about first. Then I can write the reply." : "This email doesn't need a reply." };
      if (/do|need|next/.test(q)) return todo(item, outcome);
      return preview;
    },
  };
}
