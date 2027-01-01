import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, BookOpenText, Bookmark, BriefcaseBusiness, CalendarDays, Check, CircleHelp, Clock, Compass, Copy, FileText, Globe, GraduationCap, Lightbulb, Mail, MapPin, Pencil, RefreshCw, RotateCcw, Scale, Send, Settings2, ShieldAlert, ShieldCheck, Target, UserRound, WifiOff, X } from "lucide-react";
import { useNavigate } from "react-router";
import { careerProfiles, daysSince, followUpAfter, modulePaths as paths, openStages, quietDays, scamLevel, scamSigns, scamText, resumes, sourceInfo } from "../ask-answers";
import type { Answer, SourceId, UsedItem } from "../ask-answers";
import type { JobApplication } from "../../job-applications/application.types";
import { Tip } from "./AskPanels";

type Ui = Record<string, string>;
export type CardProps = { answer: Answer; ui: Ui; jobs: JobApplication[]; busy: boolean; /** What the user said next, once they have answered. */ reply?: string; onUi: (patch: Ui) => void; onAsk: (text: string) => void; onRetry: () => void; onEdit: () => void; onSources: () => void };

function CopyButton({ text, label = "Copy", main }: { text: string; label?: string; main?: boolean }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="ac-btn" data-kind={main ? "main" : undefined} onClick={() => { void navigator.clipboard?.writeText(text).catch(() => undefined); setDone(true); window.setTimeout(() => setDone(false), 1500); }}>{done ? <Check size={15} /> : <Copy size={15} />}{done ? "Copied" : label}</button>;
}

/* Opens the module that owns the job, with the details already filled in. */
function Handoff({ to, state, children, quiet }: { to: string; state?: unknown; children: ReactNode; quiet?: boolean }) {
  const navigate = useNavigate();
  return <button type="button" className="ac-btn" data-kind={quiet ? undefined : "main"} onClick={() => navigate(to, { state })}>{children}<ArrowRight size={15} aria-hidden="true" /></button>;
}

function Choices({ label, options, value, onPick, disabled }: { label: string; options: string[]; value?: string; onPick: (v: string) => void; disabled?: boolean }) {
  return <div className="ac-choices" role="group" aria-label={label}>{options.map(o => <button key={o} type="button" aria-pressed={value === o} disabled={disabled} onClick={() => onPick(o)}>{value === o && <Check size={14} />}{o}</button>)}</div>;
}

/* ---------- Job fit ---------- */
type Status = "met" | "resume" | "ask" | "gap";
const fitRows: { id: string; name: string; status: Status; note: string }[] = [
  { id: "react", name: "React and reusable components", status: "met", note: "Used in 4 of your projects" },
  { id: "a11y", name: "Accessible interfaces", status: "met", note: "In your profile and resume" },
  { id: "perf", name: "App performance", status: "resume", note: "You have this, but your resume doesn't show it" },
  { id: "cypress", name: "Testing with Cypress", status: "ask", note: "Not in your profile. Have you used it?" },
  { id: "graphql", name: "GraphQL", status: "gap", note: "Not in your profile. This is your biggest gap" },
];
const statusLabel: Record<Exclude<Status, "ask">, string> = { met: "Matched", resume: "Not in resume", gap: "To learn" };
/* One part per requirement, filled for each one that is met. */
function FitRing({ met, total }: { met: number; total: number }) {
  const part = 100 / total, space = 5.5;
  return <svg className="ac-ring" viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => <circle key={i} cx="24" cy="24" r="19" pathLength={100} strokeDasharray={`${part - space} ${100 - part + space}`} transform={`rotate(${-90 + (i * part + space / 2) * 3.6} 24 24)`} data-on={i < met} />)}
    <path d="M16.5 24.5l5 5 10-10.5" />
  </svg>;
}
function Fit({ answer, ui, jobs, onUi }: CardProps) {
  const rows = fitRows.map(r => r.id !== "cypress" || !ui.cypress ? r : ui.cypress === "no" ? { ...r, status: "gap" as Status, note: "You haven't used it yet" } : { ...r, status: "resume" as Status, note: ui.cypress === "added" ? "Added to your profile, not in your resume yet" : "You've used it, but it's not in your profile" });
  const met = rows.filter(r => r.status === "met" || r.status === "resume").length;
  const status = jobs.find(j => j.id === answer.job?.id)?.status;
  const interviewing = status === "interviewing" || status === "shortlisted";
  const used = ui.cypress === "yes" || ui.cypress === "added";
  const toResume = <Handoff key="resume" quiet={interviewing} to={paths.resume} state={{ job: answer.job, instructions: used ? ["Add performance work", "Add Cypress testing"] : ["Add performance work"] }}>Update my resume</Handoff>;
  const toPractice = <Handoff key="practice" quiet={!interviewing} to={paths.practice} state={{ job: answer.job, topic: "GraphQL" }}>Practise GraphQL</Handoff>;
  const learn = ui.cypress === "no" ? "learn the GraphQL basics first, then Cypress" : "learn the GraphQL basics";
  const show = used ? "your performance work and Cypress" : "your performance work";
  const advice = interviewing ? `you're already in their interview process. Before you meet them, ${learn}. ${used ? `Add ${show} to your resume, and be ready to talk about both.` : `Be ready to talk about ${show} too.`}`
    : `you've already applied, so use this time to ${learn}. Add ${show} to your resume in case they ask for it again.`;
  return <>
    <div className="ac-verdict">
      <FitRing met={met} total={rows.length} />
      <div><h4>Good fit</h4><p>{answer.job?.title}, {answer.job?.company}</p></div>
      <p><b>{met} of {rows.length}</b> key requirements</p>
    </div>
    <ul className="ac-reqs">{rows.map(r => <li key={r.id} data-status={r.status}>
      <span className="ac-req-mark" aria-hidden="true">{r.status === "met" ? <Check size={14} strokeWidth={3} /> : r.status === "resume" ? <FileText size={14} /> : r.status === "ask" ? <CircleHelp size={15} /> : <BookOpenText size={14} />}</span>
      <div><strong>{r.name}</strong><small>{r.note}</small></div>
      <div className="ac-req-end">{r.status !== "ask" && <span>{statusLabel[r.status]}</span>}
        {r.id === "cypress" && !ui.cypress && <Choices label="Have you used Cypress?" options={["Yes, I have", "Not yet"]} onPick={v => onUi({ cypress: v === "Not yet" ? "no" : "yes" })} />}
        {r.id === "cypress" && ui.cypress === "yes" && <button type="button" className="ac-link" onClick={() => onUi({ cypress: "added" })}>Add to my profile</button>}
        {r.id === "cypress" && ui.cypress && <button type="button" className="ac-link" onClick={() => onUi({ cypress: "" })}>Undo</button>}
      </div>
    </li>)}</ul>
    <p><b>My advice:</b> {advice}</p>
    <div className="ac-actions">{interviewing ? [toPractice, toResume] : [toResume, toPractice]}</div>
  </>;
}

/* ---------- Resume ---------- */
/* The number is only ever the user's own: `ask` is the question, `add` places their answer in the bullet. */
const bullets = {
  first: { before: "Worked on the company dashboard.", after: "Built reusable React and TypeScript components for the company dashboard, with full keyboard support", short: "Built accessible React components for the company dashboard", added: ["reusable React and TypeScript components", "full keyboard support", "accessible React components"], why: "it says what you built and which skills you used. Both are in your profile.", ask: "How many people use this dashboard?", unit: "people", add: (n: string) => `, used by ${n} people` },
  next: { before: "Fixed slow pages.", after: "Made dashboard pages load faster by splitting the code and loading images only when needed", short: "Made dashboard pages faster with code splitting", added: ["splitting the code and loading images only when needed", "with code splitting"], why: "it says how you fixed the problem. The details come from your profile.", ask: "How much did the load time drop?", unit: "%", add: (n: string) => `, cutting load time by ${n}%` },
};
/* Marks the words that are new compared with the old bullet. */
function Marked({ text, added, code }: { text: string; added: string[]; code?: boolean }) {
  const show = (p: string) => code ? colourCode("HTML", p) : p;
  const parts = added.reduce<string[]>((all, a) => all.flatMap(p => added.includes(p) || !p.includes(a) ? [p] : [p.slice(0, p.indexOf(a)), a, p.slice(p.indexOf(a) + a.length)]), [text]);
  return <p>{parts.map((p, i) => added.includes(p) ? <mark key={i}>{show(p)}</mark> : <Fragment key={i}>{show(p)}</Fragment>)}</p>;
}
function Rewrite({ answer, ui, onUi }: CardProps) {
  const b = bullets[answer.line ?? "first"];
  const text = ui.text || (answer.short ? b.short : b.after) + (ui.num ? b.add(ui.num) : "") + ".";
  const [draft, setDraft] = useState(text);
  const [num, setNum] = useState("");
  const done = ui.state === "accepted", skipped = ui.state === "skipped", editing = ui.state === "editing";
  return <>
    <p>Here's a {answer.short ? "shorter" : "stronger"} version of your {answer.line === "next" ? "second" : "first"} bullet in <b>{answer.resume}</b>.</p>
    <div className="ac-diff" data-skipped={skipped}>
      <div><small>Before</small><p>{b.before}</p></div>
      <span className="ac-diff-arrow" aria-hidden="true"><ArrowDown size={15} /></span>
      <div data-new><small>After</small>{editing ? <textarea aria-label="Edit the new bullet" autoFocus rows={3} value={draft} onChange={e => setDraft(e.target.value)} /> : <Marked text={text} added={ui.text || skipped ? [] : ui.num ? [...b.added, b.add(ui.num).slice(2)] : b.added} />}</div>
    </div>
    {!done && !skipped && !editing && <>
      <p><b>Why it's better:</b> {answer.short ? "it keeps the main point in fewer words." : b.why}</p>
      {!ui.text && (ui.num ? <p className="ac-done" role="status"><Check size={16} aria-hidden="true" /> Your number is added. <button type="button" className="ac-link" onClick={() => onUi({ num: "" })}>Remove</button></p>
        : <form className="ac-number" onSubmit={e => { e.preventDefault(); if (Number(num)) { onUi({ num: Number(num).toLocaleString("en-IN") }); setNum(""); } }}>
          <div><strong>{b.ask}</strong><small>Optional. I won't guess a number.</small></div>
          <label><input aria-label={b.ask} inputMode="numeric" maxLength={7} value={num} onChange={e => setNum(e.target.value.replace(/\D/g, ""))} />{b.unit}</label>
          <button type="submit" className="ac-btn" disabled={!Number(num)}>Add</button>
        </form>)}
    </>}
    {done ? <p className="ac-done" role="status"><Check size={16} aria-hidden="true" /> Saved to {answer.resume}. <button type="button" className="ac-link" onClick={() => onUi({ state: "" })}>Undo</button></p>
      : skipped ? <p className="ac-done" data-quiet role="status">Skipped. Your resume didn't change. <button type="button" className="ac-link" onClick={() => onUi({ state: "" })}>Undo</button></p>
      : editing ? <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" disabled={!draft.trim()} onClick={() => onUi({ text: draft.trim(), state: "accepted" })}><Check size={15} /> Save to resume</button><button type="button" className="ac-btn" onClick={() => onUi({ state: "" })}>Cancel</button></div>
      : <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" onClick={() => onUi({ state: "accepted" })}><Check size={15} /> Save to resume</button><button type="button" className="ac-btn" onClick={() => { setDraft(text); onUi({ state: "editing" }); }}><Pencil size={14} /> Edit</button><button type="button" className="ac-btn" onClick={() => onUi({ state: "skipped" })}><X size={15} /> Skip</button></div>}
  </>;
}
type Fix = { title: string; why: string; where: string };
const reviews: Record<string, { keep: string; fixes: Fix[] }> = {
  [resumes[0]]: { keep: "your accessibility work is clear and easy to find. Leave it as it is.", fixes: [
    { title: "Add your performance work", why: "It's in your profile, but not in this resume", where: "Experience" },
    { title: "Say what you built", why: "\"Worked on the company dashboard\" is too general", where: "Experience" },
    { title: "Move your skills higher", why: "React and TypeScript only appear on page two", where: "Skills" }] },
  [resumes[1]]: { keep: "your skills are grouped well and easy to scan. Leave them as they are.", fixes: [
    { title: "Lead with one strength", why: "Frontend, backend and DevOps get equal space", where: "Summary" },
    { title: "Show what your API work changed", why: "Three bullets say what you did, not the result", where: "Experience" },
    { title: "Shorten your older roles", why: "Your first job takes a third of page one", where: "Experience" }] },
};
function Review({ answer }: CardProps) {
  const { keep, fixes } = reviews[answer.resume ?? resumes[0]];
  return <>
    <div className="ac-verdict" data-tone="blue">
      <span className="ac-verdict-icon"><FileText size={22} aria-hidden="true" /></span>
      <div><h4>{fixes.length} fixes to make</h4><p>{answer.resume}{answer.job ? `, for ${answer.job.company}` : ""}</p></div>
      <p>Most important first</p>
    </div>
    <ol className="ac-reqs ac-fixes">{fixes.map((f, i) => <li key={f.title}>
      <span className="ac-req-mark" aria-hidden="true">{i + 1}</span>
      <div><strong>{f.title}</strong><small>{f.why}</small></div>
      <div className="ac-req-end"><span>{f.where}</span></div>
    </li>)}</ol>
    <p><b>What works:</b> {keep}</p>
    <div className="ac-actions"><Handoff to={paths.resume} state={{ job: answer.job, resume: answer.resume, instructions: fixes.map(f => f.title) }}>Fix in Resume Studio</Handoff></div>
  </>;
}
/* Shows exactly what goes to Resume Studio. Nothing is created until the user generates it there. */
function Tailor({ answer, ui, onUi }: CardProps) {
  const [note, setNote] = useState("");
  const profile = ui.profile ?? answer.profile ?? careerProfiles[0];
  const notes = ui.notes === undefined ? answer.instructions ?? [] : ui.notes.split("\n").filter(Boolean);
  const keep = (list: string[]) => onUi({ notes: list.join("\n") });
  const add = note.trim();
  return <>
    <div className="ac-verdict" data-tone="blue">
      <span className="ac-verdict-icon"><FileText size={22} aria-hidden="true" /></span>
      <div><h4>New resume for {answer.job?.company}</h4><p>{answer.job?.title}</p></div>
      <p>Not created yet</p>
    </div>
    <div className="ac-pass">
      <section><h5>Career profile</h5><Choices label="Career profile" options={[...careerProfiles]} value={profile} onPick={v => onUi({ profile: v })} /></section>
      <section><h5>Your instructions</h5>
        <div>
          {notes.length > 0 && <ul>{notes.map(n => <li key={n}>{n}<button type="button" aria-label={`Remove: ${n}`} onClick={() => keep(notes.filter(x => x !== n))}><X size={14} /></button></li>)}</ul>}
          <form onSubmit={e => { e.preventDefault(); if (add) { if (!notes.includes(add)) keep([...notes, add]); setNote(""); } }}><input aria-label="Add an instruction" placeholder={notes.length ? "Add another instruction" : "Example: keep it to one page"} maxLength={120} value={note} onChange={e => setNote(e.target.value)} /><button type="submit" className="ac-btn" disabled={!add}>Add</button></form>
        </div>
      </section>
    </div>
    <p>This chat isn't sent, and your current resumes stay as they are.</p>
    <div className="ac-actions"><Handoff to={paths.resume} state={{ job: answer.job, profile, instructions: notes }}>Open in Resume Studio</Handoff></div>
  </>;
}

/* ---------- Interview ---------- */
type Topic = { name: string; why: string; score?: number; status?: string; tone?: "good" | "new" };
function Prepare({ answer }: CardProps) {
  const job = answer.job, scores = answer.used.some(u => u.source === "practice");
  const topics: Topic[] = [
    { name: "Accessibility", why: scores ? job ? "The job asks for it, and it's your lowest score" : "This is your lowest score" : "The job asks for it", score: 45 },
    ...(job ? [{ name: "GraphQL", why: "The job asks for it, but it's not in your profile", status: "New topic", tone: "new" as const }] : []),
    { name: "App performance", why: job ? "The job asks for it, so refresh the basics" : "Refresh the basics", score: 68 },
    { name: "Reusable components", why: "You know this well, so prepare one good story", status: "Strong", tone: "good" },
  ];
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><BookOpenText size={22} aria-hidden="true" /></span>
      <div><h4>{topics.length} topics to prepare</h4><p>{job ? `${job.title}, ${job.company}` : "From your practice results"}</p></div>
      <p>Most important first</p>
    </div>
    <ol className="ac-reqs ac-fixes">{topics.map((t, i) => <li key={t.name}>
      <span className="ac-req-mark" aria-hidden="true">{i + 1}</span>
      <div><strong>{t.name}</strong><small>{t.why}</small></div>
      {t.score === undefined ? <span className="ac-topic-state" data-tone={t.tone}>{t.status}</span> : scores && <span className="ac-score" role="img" aria-label={`Practice score ${t.score} percent`}><span>Your score <b>{t.score}%</b></span><i><i style={{ inlineSize: t.score + "%" }} /></i></span>}
    </li>)}</ol>
    <p><b>My advice:</b> practise accessibility first{job ? ", then learn the GraphQL basics" : ", then performance"}. Keep one short story ready about the components you built.</p>
    <div className="ac-actions"><Handoff to={paths.practice} state={{ job, topic: "Accessibility" }}>Practise accessibility</Handoff><Handoff quiet to={paths.practice} state={{ job, topic: job ? "GraphQL" : "App performance" }}>Practise {job ? "GraphQL" : "performance"}</Handoff></div>
  </>;
}
/* ---------- Practice mistake ---------- */
const mistakes = {
  first: {
    title: "Use a real button", about: "Accessibility practice", note: "Common mistake", question: "Build a control that opens a menu.", label: "Your answer",
    before: "<div onClick={open}>Menu</div>", after: "<button aria-expanded={isOpen} onClick={open}>Menu</button>", added: ["<button aria-expanded={isOpen}", "</button>"],
    why: [["It works with a keyboard", "People can reach it with Tab and press it with Enter"], ["Screen readers understand it", "They say it's a button, and if the menu is open"]],
    rule: "if it does something, use a button. If it opens another page, use a link.",
  },
  next: {
    title: "Name your icon buttons", about: "Another example of the same mistake", note: "", question: "Build an icon that deletes a file.", label: "Not this",
    before: '<img src="bin.svg" onClick={remove} />', after: '<button onClick={remove}><img src="bin.svg" alt="Delete file" /></button>', added: ["<button onClick={remove}>", 'alt="Delete file"', "</button>"],
    why: [["It works with a keyboard", "An image can't be reached with Tab, but a button can"], ["Screen readers can name it", "They say \"Delete file, button\""]],
    rule: "if a button has no text, give it a name.",
  },
};
function Mistake({ answer }: CardProps) {
  const m = mistakes[answer.line ?? "first"];
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><Lightbulb size={22} aria-hidden="true" /></span>
      <div><h4>{m.title}</h4><p>{m.about}</p></div>
      {m.note && <p>{m.note}</p>}
    </div>
    <p><b>The question:</b> {m.question}</p>
    <div className="ac-diff" data-code>
      <div><small>{m.label}</small><p>{colourCode("HTML", m.before)}</p></div>
      <span className="ac-diff-arrow" aria-hidden="true"><ArrowDown size={15} /></span>
      <div data-new><small>Better</small><Marked text={m.after} added={m.added} code /></div>
    </div>
    <div>
      <p><b>Why it's better:</b></p>
      <ul className="ac-reqs">{m.why.map(([name, why]) => <li key={name}><span className="ac-req-mark" aria-hidden="true"><Check size={15} /></span><div><strong>{name}</strong><small>{why}</small></div></li>)}</ul>
    </div>
    <p><b>Remember:</b> {m.rule}</p>
    <div className="ac-actions"><Handoff to={paths.practice} state={{ topic: "Accessibility" }}>Try a similar question</Handoff></div>
  </>;
}

/* ---------- Learning a topic: one idea, one example and one question at a time ---------- */
/* A small colour pass for short examples. The first rule that matches a piece of code wins. */
const codeRules: Record<string, [string, RegExp][]> = {
  JavaScript: [["comment", /\/\/.*/y], ["text", /"[^"]*"|'[^']*'|`[^`]*`/y], ["word", /\b(?:function|return|const|let|if|else|new|for|while|true|false|null|undefined)\b/y], ["number", /\b\d+(?:\.\d+)?\b/y], ["call", /[A-Za-z_$][\w$]*(?=\()/y], ["plain", /[A-Za-z_$][\w$]*|\s+|[^]/y]],
  HTML: [["comment", /<!--[^]*?-->/y], ["text", /"[^"]*"/y], ["word", /<\/?[a-z][\w-]*|\/?>/y], ["call", /[A-Za-z][\w-]*(?==)/y], ["plain", /[\w-]+|\s+|[^]/y]],
};
function colourCode(language: string, text: string) {
  const rules = codeRules[language] ?? [["plain", /[^]+/y]], out: { kind: string; text: string }[] = [];
  for (let at = 0; at < text.length;) {
    for (const [kind, rule] of rules) {
      rule.lastIndex = at;
      const found = rule.exec(text)?.[0];
      if (!found) continue;
      const before = out.at(-1);
      if (before?.kind === kind) before.text += found; else out.push({ kind, text: found });
      at += found.length;
      break;
    }
  }
  return out.map((t, i) => t.kind === "plain" ? t.text : <span key={i} data-code={t.kind}>{t.text}</span>);
}
export function CodeBlock({ language, text }: { language: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return <figure className="an-code"><figcaption><span>{language}</span><button type="button" onClick={() => { void navigator.clipboard?.writeText(text).catch(() => undefined); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "Copied" : "Copy"}</button></figcaption><pre><code>{colourCode(language, text)}</code></pre></figure>;
}
type Step = { idea: string; about: string; code: string; ask: string; options: string[]; right: string; yes: string; no: string };
const closureSteps: Step[] = [
  { idea: "A function that remembers", about: "A closure is a function that remembers the variables around it, even after the outer function has finished.",
    code: "function counter() {\n  let count = 0;\n  return () => ++count;\n}\n\nconst next = counter();\nnext();\nnext();",
    ask: "What do the two calls to next() return?", options: ["1, then 1", "1, then 2", "0, then 1"], right: "1, then 2", yes: "next() remembers count, so it keeps going up.", no: "count starts at 0 only once. Each call adds 1 to the same count." },
  { idea: "Each one has its own memory", about: "When you call the outer function again, you get a new function with its own separate variables.",
    code: "// counter() is the same as in step 1\nconst a = counter();\nconst b = counter();\n\na();\na();\nb();",
    ask: "What does b() return?", options: ["1", "2", "3"], right: "1", yes: "b has its own count, and this is its first call.", no: "a and b don't share a count. This is the first call to b." },
  { idea: "A real use", about: "Here a closure stops a payment from being sent twice, even if the user clicks the button two times.",
    code: "function once(run) {\n  let used = false;\n  return () => {\n    if (used) return;\n    used = true;\n    run();\n  };\n}\n\nconst pay = once(sendPayment);\npay();\npay();",
    ask: "How many times does sendPayment run?", options: ["Twice", "Once", "Never"], right: "Once", yes: "The second call sees that used is true, and stops.", no: "The first call runs it and sets used to true. The second call stops early." },
];
function Lesson({ answer, ui, onUi, onAsk, busy }: CardProps) {
  const at = Math.min(Math.max(answer.step ?? 1, 1), closureSteps.length), s = closureSteps[at - 1], last = at === closureSteps.length;
  const right = ui.guess === s.right;
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><GraduationCap size={23} aria-hidden="true" /></span>
      <div><h4>{s.idea}</h4><p>JavaScript closures</p></div>
      <p>Step {at} of {closureSteps.length}</p>
    </div>
    <p>{s.about}</p>
    <CodeBlock language="JavaScript" text={s.code} />
    <div className="ac-turn">
      <p><b>Your turn:</b> {s.ask}</p>
      <Choices label={s.ask} options={s.options} value={ui.guess} onPick={v => onUi({ guess: v })} />
      {ui.guess && <p className="ac-turn-result" data-right={right} role="status"><b>{right ? "Correct." : "Not quite."}</b> {right ? s.yes : `${s.no} Try again.`}</p>}
    </div>
    {last && right && <p><b>In an interview, say:</b> "A closure is a function that remembers the variables around it. I use it to keep a value private."</p>}
    {right && <div className="ac-actions">{last ? <Handoff to={paths.practice} state={{ topic: "JavaScript closures" }}>Practise closures</Handoff> : <button type="button" className="ac-btn" data-kind="main" disabled={busy} onClick={() => onAsk(`Closures, step ${at + 1}`)}>Next step<ArrowRight size={15} aria-hidden="true" /></button>}</div>}
  </>;
}

/* ---------- Scam check ---------- */
const signTone = { serious: ["Serious", "bad"], weak: ["Weaker sign", "warn"] } as const;
function Scam({ answer, ui, onUi, onAsk, busy }: CardProps) {
  const found = scamSigns(answer.message ?? "");
  const spoke = ui.spoke === "Yes";
  const signs = found.filter(s => !(s.id === "selected" && spoke));
  const level = scamLevel(signs);
  return <>
    <div className="ac-verdict" data-tone={level === "high" ? "red" : level === "careful" ? "gold" : undefined}>
      <span className="ac-verdict-icon">{level === "none" ? <ShieldCheck size={22} aria-hidden="true" /> : <ShieldAlert size={22} aria-hidden="true" />}</span>
      <div><h4>{scamText[level].title}</h4><p>{scamText[level].line}</p></div>
      {!!signs.length && <p>{signs.length} warning {signs.length === 1 ? "sign" : "signs"}</p>}
    </div>
    <ul className="ac-reqs">
      {found.map(s => {
        const cleared = s.id === "selected" && spoke, [label, tone] = signTone[s.weight];
        return <li key={s.id} data-sign={cleared ? "clear" : s.weight}>
          <span className="ac-req-mark" aria-hidden="true">{cleared ? <Check size={15} /> : <AlertTriangle size={14} />}</span>
          <div><strong>{cleared ? "You spoke to the company" : s.title}</strong><small>{s.id === "selected" ? cleared ? "So being selected isn't a warning sign" : "Did you speak to anyone from the company?" : s.why}</small></div>
          {s.id === "selected" ? <div className="ac-req-end"><Choices label="Did you speak to anyone from the company?" options={["Yes", "No"]} value={ui.spoke} onPick={v => onUi({ spoke: v })} /></div> : <span className="ac-topic-state" data-tone={tone}>{label}</span>}
        </li>;
      })}
      <li data-sign="unknown"><span className="ac-req-mark" aria-hidden="true"><Globe size={14} /></span><div><strong>I couldn't verify this job</strong><small>It isn't on the company's careers page</small></div><span className="ac-topic-state" data-tone="plain">Not found</span></li>
    </ul>
    <p><b>What to do:</b> {level === "high" ? "stop replying for now. Find the company's website yourself and ask them about this offer. Don't use the contact details in this message."
      : level === "careful" ? "don't share Aadhaar, PAN or bank details yet. Ask for proof, or contact the company through its own website."
      : "reply if you're interested, but contact the company through its own website before you share any documents."}</p>
    <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" disabled={busy} onClick={() => onAsk(level === "high" ? "Write a message to the real company" : "Write a reply that asks for proof")}>{level === "high" ? "Ask the real company" : "Ask for proof"}<ArrowRight size={15} aria-hidden="true" /></button></div>
  </>;
}

/* ---------- Career direction ---------- */
type Role = { name: string; why: string; learn: string; change: string; jobs: string };
const leadRoles: Role[] = [
  { name: "Frontend Lead", why: "Closest to your work now", learn: "Mentoring and planning", change: "Small", jobs: "Many" },
  { name: "UI Platform Engineer", why: "Uses your component skills", learn: "Design systems, build tools", change: "Medium", jobs: "Some" },
  { name: "Engineering Manager", why: "You would lead people full time", learn: "Hiring and feedback", change: "Big", jobs: "Some" },
];
const makerRoles: Role[] = [
  { name: "UI Platform Engineer", why: "Uses your component skills", learn: "Design systems, build tools", change: "Small", jobs: "Some" },
  { name: "Full Stack Engineer", why: "Builds on your API work", learn: "Node.js and databases", change: "Medium", jobs: "Many" },
  { name: "Accessibility Specialist", why: "Few people know this well", learn: "Accessibility audits", change: "Medium", jobs: "Few" },
];
const firstSteps: Record<string, string[][]> = {
  "Frontend Lead": [["Lead one small thing", "Ask to run one feature, from plan to release"], ["Help another developer", "Review their code and explain your reasons"], ["Learn to plan", "Split one big task into small parts with dates"], ["Update your resume", "Write what you led and what changed"]],
  "UI Platform Engineer": [["Choose one shared component", "Make it easy for other teams to use"], ["Write its guide", "Show how to use it, with examples"], ["Add checks", "Test it, including with a keyboard"], ["Update your resume", "Write which teams use it"]],
};
const anyRole = [["Read five job posts", "Note the skills that come up again and again"], ["Learn one missing skill", "Start with the one most jobs ask for"], ["Build something small", "Use the skill in a real example"], ["Update your resume", "Write what you built and what changed"]];

function Career({ answer, ui, onUi, onAsk, busy }: CardProps) {
  if (answer.role) {
    const steps = firstSteps[answer.role] ?? anyRole;
    return <>
      <div className="ac-verdict">
        <span className="ac-verdict-icon"><CalendarDays size={22} aria-hidden="true" /></span>
        <div><h4>Your first 4 weeks</h4><p>Towards {answer.role}</p></div>
        <p>2 to 3 hours a week</p>
      </div>
      <ol className="ac-reqs ac-fixes">{steps.map(([name, how], i) => <li key={name}><span className="ac-req-mark" aria-hidden="true">{i + 1}</span><div><strong>{name}</strong><small>{how}</small></div><span className="ac-topic-state" data-tone="plain">Week {i + 1}</span></li>)}</ol>
      <p><b>My advice:</b> do one step at a time. If a week gets busy, move the step to the next week.</p>
      <div className="ac-actions"><CopyButton main text={steps.map(([name, how], i) => `Week ${i + 1}: ${name}. ${how}.`).join("\n")} label="Copy plan" /></div>
    </>;
  }
  const questions = [
    { id: "lead", text: "Would you like to lead people?", why: "It changes which roles I suggest", options: ["Yes, a small team", "No, stay hands-on"] },
    { id: "time", text: "When do you want to change roles?", why: "It changes how big the step can be", options: ["Within 6 months", "I can take longer"] },
  ];
  const done = questions.filter(q => ui[q.id]).length;
  if (done < 2) return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><Compass size={22} aria-hidden="true" /></span>
      <div><h4>Two quick questions first</h4><p>So my answer fits you</p></div>
      <p>{done} of 2 answered</p>
    </div>
    <ul className="ac-reqs ac-fixes">{questions.map((q, i) => <li key={q.id}><span className="ac-req-mark" aria-hidden="true">{i + 1}</span><div><strong>{q.text}</strong><small>{q.why}</small></div><div className="ac-req-end"><Choices label={q.text} options={q.options} value={ui[q.id]} onPick={v => onUi({ [q.id]: v })} /></div></li>)}</ul>
  </>;
  const lead = ui.lead.startsWith("Yes"), soon = ui.time === "Within 6 months";
  const roles = lead ? leadRoles : makerRoles, top = roles[0];
  const rows: [string, keyof Role][] = [["Why it fits", "why"], ["To learn", "learn"], ["Step size", "change"], ["Open jobs", "jobs"]];
  return <>
    <div className="ac-verdict" role="status">
      <span className="ac-verdict-icon"><Compass size={22} aria-hidden="true" /></span>
      <div><h4>{top.name} fits you best</h4><p>{lead ? "You want to lead, and it's close to your work now" : "You want to stay hands-on, and it uses your strengths"}</p></div>
      <p>3 options</p>
    </div>
    <p className="ac-answers"><span>You said:</span> {ui.lead}. {ui.time}. <button type="button" className="ac-link" onClick={() => onUi({ lead: "", time: "" })}>Change</button></p>
    <div className="ac-versus" data-cols="3"><table>
      <thead><tr><td />{roles.map(o => <th key={o.name} scope="col" data-pick={o === top}><strong>{o.name}</strong></th>)}</tr></thead>
      <tbody>{rows.map(([name, key]) => <tr key={key}><th scope="row">{name}</th>{roles.map(o => <td key={o.name} data-pick={o === top}>{o[key]}</td>)}</tr>)}</tbody>
    </table></div>
    <p><b>My advice:</b> {lead ? soon ? "ask to lead one project in your current job now. It gives you a real example for interviews." : "lead a few projects first, then apply for a lead role with real examples." : soon ? "make one of your shared components ready for other teams. It's the best proof for this role." : "start with one shared component, then grow it into a small design system."}</p>
    <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" disabled={busy} onClick={() => onAsk(`Plan my first steps to become a ${top.name}`)}>Plan my first steps<ArrowRight size={15} aria-hidden="true" /></button></div>
  </>;
}

/* ---------- Compare offers, or open applications ---------- */
const suits = (j: JobApplication) => /remote/i.test(j.workMode) || /chennai/i.test(j.location);
const place = (j: JobApplication) => [j.workMode, j.location].filter(Boolean).join(", ") || "Not stated";
const teamwork = (j: JobApplication) => /cross-functional|lead|mentor/i.test(j.description);
const stageText: Record<string, string> = { interviewing: "Interviewing", shortlisted: "Shortlisted", applied: "Applied" };

function Compare(props: CardProps) {
  return props.answer.about === "offers" ? <Offers {...props} /> : <Focus {...props} />;
}
function Offers({ answer, jobs, ui, onUi }: CardProps) {
  const profile = answer.used.some(u => u.source === "profile"), local = answer.used.some(u => u.source === "memory");
  const [pay, setPay] = useState<Ui>({});
  const score = (j: JobApplication) => (local && suits(j) ? 2 : 0) + (profile && teamwork(j) ? 1 : 0);
  const shown = jobs.filter(j => j.status === "offer").sort((a, b) => score(b) - score(a)).slice(0, 3);
  if (shown.length < 2) return <p>{shown.length ? `You have one offer, from ${shown[0].company}. When you add another one, I can compare them.` : "You don't have any offers to compare yet."}</p>;
  const good = (j: JobApplication) => local && suits(j) ? "You don't need to move" : profile && teamwork(j) ? "Working with other teams helps you become a lead" : suits(j) ? "You can work from anywhere" : "Some time in the office with your team";
  const check = (j: JobApplication) => suits(j) ? "Ask who you would work with" : local ? `You would need to move${j.location ? ` to ${j.location}` : ""}` : `Ask how many days you go to the ${j.location || "main"} office`;
  const amount = (j: JobApplication) => Number(ui[`pay-${j.id}`]) || 0;
  const added = shown.every(amount);
  const [high, low] = [...shown].sort((a, b) => amount(b) - amount(a));
  const gap = Math.round((amount(high) - amount(low)) * 10) / 10;
  const clear = score(shown[0]) > score(shown[1]);
  const top = clear ? shown[0] : added && gap ? high : undefined;
  const rows: [string, (j: JobApplication) => ReactNode][] = [
    ["Work place", place], ["Good for you", good], ["Check first", check],
    ["Yearly pay", j => amount(j) ? <b>₹{amount(j)} lakh</b> : j.salary || <span className="ac-unknown">Not added</span>],
  ];
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><Scale size={22} aria-hidden="true" /></span>
      <div><h4>{top ? `${top.company} suits you better` : "Both offers look equal so far"}</h4><p>{top ? !clear ? "It pays more" : local && suits(top) ? "You can take it without moving" : "It's closer to your goal, a lead role" : "I need a little more to pick one"}</p></div>
      <p>{shown.length} offers</p>
    </div>
    <div className="ac-versus"><table>
      <thead><tr><td />{shown.map(j => <th key={j.id} scope="col" data-pick={j === top}><strong>{j.company}</strong><small>{j.title}</small></th>)}</tr></thead>
      <tbody>{rows.map(([name, cell]) => <tr key={name}><th scope="row">{name}</th>{shown.map(j => <td key={j.id} data-pick={j === top}>{cell(j)}</td>)}</tr>)}</tbody>
    </table></div>
    {added ? <p className="ac-done" role="status"><Check size={16} aria-hidden="true" /> Pay is added. <button type="button" className="ac-link" onClick={() => onUi(Object.fromEntries(shown.map(j => [`pay-${j.id}`, ""])))}>Remove</button></p>
      : !shown.every(j => j.salary) && <form className="ac-number ac-pay" onSubmit={e => { e.preventDefault(); if (shown.every(j => Number(pay[j.id]))) { onUi(Object.fromEntries(shown.map(j => [`pay-${j.id}`, String(Number(pay[j.id]))]))); setPay({}); } }}>
        <div><strong>What does each offer pay?</strong><small>Optional. Yearly pay in lakh.</small></div>
        {shown.map(j => <label key={j.id}>{j.company}<input aria-label={`Yearly pay at ${j.company} in lakh`} inputMode="decimal" maxLength={5} value={pay[j.id] ?? ""} onChange={e => setPay({ ...pay, [j.id]: e.target.value.replace(/[^\d.]/g, "") })} /></label>)}
        <button type="submit" className="ac-btn" disabled={!shown.every(j => Number(pay[j.id]))}>Add</button>
      </form>}
    <p><b>My advice:</b> {!top ? profile ? "add the pay for each offer, and I'll compare that too." : "add the pay for each offer. If you turn on Full profile, I can also use your career goals."
      : !added ? `choose ${top.company} if the pay is similar. Get both offers in writing before you decide.`
      : !gap ? `both pay the same, so choose ${top.company}. Get the offer in writing first.`
      : !clear ? `${top.company} pays ₹${gap} lakh more a year, and nothing else sets them apart yet. Get the offer in writing first.`
      : high === top ? `${top.company} also pays ₹${gap} lakh more a year, so it's the stronger choice. Get the offer in writing first.`
      : `${high.company} pays ₹${gap} lakh more a year. Choose it only if that matters more to you than ${local && suits(top) ? "staying where you are" : "moving towards a lead role"}.`}</p>
    <div className="ac-actions"><Handoff to={paths.applications} state={{ status: "offer" }}>Open my offers</Handoff></div>
  </>;
}
function Focus({ answer, jobs }: CardProps) {
  const local = answer.used.some(u => u.source === "memory");
  const shown = jobs.filter(j => openStages.includes(j.status)).sort((a, b) => (local ? Number(suits(b)) - Number(suits(a)) : 0) || openStages.indexOf(a.status) - openStages.indexOf(b.status)).slice(0, 3);
  const top = shown[0];
  if (!top) return <p>You don't have any open applications yet.</p>;
  if (answer.about === "local") {
    const fit = jobs.filter(j => openStages.includes(j.status) && suits(j)).sort((a, b) => openStages.indexOf(a.status) - openStages.indexOf(b.status));
    if (!fit.length) return <p>All your open applications need a move, or don't say where the job is.</p>;
    return <>
      <div className="ac-verdict">
        <span className="ac-verdict-icon"><MapPin size={22} aria-hidden="true" /></span>
        <div><h4>{fit.length} {fit.length === 1 ? "job doesn't" : "jobs don't"} need a move</h4><p>They are remote or in Chennai</p></div>
        {fit.length > 5 && <p>Showing 5</p>}
      </div>
      <ol className="ac-reqs ac-fixes">{fit.slice(0, 5).map((j, i) => <li key={j.id}><span className="ac-req-mark" aria-hidden="true">{i + 1}</span><div><strong>{j.company}</strong><small>{j.title}, {place(j)}</small></div><span className="ac-topic-state" data-tone={j.status === "applied" ? "plain" : "good"}>{stageText[j.status]}</span></li>)}</ol>
      <div className="ac-actions"><Handoff to={paths.applications}>Open my applications</Handoff></div>
    </>;
  }
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon"><Target size={22} aria-hidden="true" /></span>
      <div><h4>Focus on {top.company}</h4><p>{local && suits(top) ? "You can take it without moving" : top.status === "applied" ? "It's your most recent application" : "It's the furthest along"}</p></div>
      <p>Top {shown.length}</p>
    </div>
    <ol className="ac-reqs ac-fixes">{shown.map((j, i) => <li key={j.id}><span className="ac-req-mark" aria-hidden="true">{i + 1}</span><div><strong>{j.company}</strong><small>{j.title}, {place(j)}</small></div><span className="ac-topic-state" data-tone={j.status === "applied" ? "plain" : "good"}>{stageText[j.status]}</span></li>)}</ol>
    <p><b>My advice:</b> {local && shown.some(j => !suits(j)) ? "start at the top. The lower ones need you to move, or don't say." : "spend your time on these first, then come back to the rest."}</p>
  </>;
}
/* ---------- Messages the user sends themselves ---------- */
/* One message with its subject. It can be edited here, and the user copies it into their own email. */
function Letter({ subject, text, ui, onUi, children }: { subject: string; text: string; ui: Ui; onUi: CardProps["onUi"]; children?: ReactNode }) {
  const shown = ui.text || text, editing = ui.state === "editing";
  const [draft, setDraft] = useState(shown);
  return <>
    <div className="ac-letter">
      <p><span>Subject</span><b>{subject}</b></p>
      {editing ? <textarea aria-label="Edit the message" autoFocus rows={10} value={draft} onChange={e => setDraft(e.target.value)} /> : <blockquote>{shown}</blockquote>}
    </div>
    {children}
    {editing ? <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" disabled={!draft.trim()} onClick={() => onUi({ text: draft.trim(), state: "" })}><Check size={15} /> Save</button><button type="button" className="ac-btn" onClick={() => onUi({ state: "" })}>Cancel</button></div>
      : <div className="ac-actions"><CopyButton main text={shown} label="Copy message" /><button type="button" className="ac-btn" onClick={() => { setDraft(shown); onUi({ state: "editing" }); }}><Pencil size={14} /> Edit</button></div>}
  </>;
}
const timeText = "Hello,\n\nThank you for the offer. I'm happy to receive it, and I'd like to read everything carefully before I reply.\n\nCould I give you my answer by [date]?\n\nThank you,\nAlex Morgan";

const verifyText = "Hello,\n\nOn [date] I got a message that offers me a job at your company. I want to make sure it's really from you.\n\nCould you please tell me if this job is open, and if the sender works for you? I've attached the message.\n\nThank you,\nAlex Morgan";
const proofText = "Hello,\n\nThank you for your message. Before we continue, could you please send me:\n\n1. The link to this job on your company website\n2. Your name, role and company email address\n3. The job details in writing\n\nThank you,\nAlex Morgan";
const moveText = "Hello,\n\nThank you for telling me about this role. I'm interested, but I can't relocate from Chennai.\n\nIs it possible to do this job remotely, or from a Chennai office?\n\nThank you,\nAlex Morgan";
const managerText = "Hi [name],\n\nI'd like to talk about my next step here. I enjoy my work, and I want to take on more responsibility.\n\nCould we take 20 minutes this week? I'd like to know which skills you want to see from me, and if there is a project I could own.\n\nThank you,\nAlex";
function FollowUp({ answer, jobs, ui, onUi }: CardProps) {
  if (answer.about === "time") return <>
    <p>Asking for time is normal. Two to five days is a fair ask. Add your date, then send this:</p>
    <Letter subject="Thank you for the offer" text={timeText} ui={ui} onUi={onUi}><p><b>Tip:</b> send it the same day you get the offer, so they know you're interested.</p></Letter>
  </>;
  if (answer.about === "verify") return <>
    <p>Send this to the email or contact form on the company's own website. Add the date you got the message:</p>
    <Letter subject="Is this job offer from you?" text={verifyText} ui={ui} onUi={onUi}><p><b>Tip:</b> attach a screenshot of the message. Wait for their answer before you do anything else.</p></Letter>
  </>;
  if (answer.about === "move") return <>
    <p>Say it early and keep it short. You don't need to explain your family reasons:</p>
    <Letter subject="Re: Job location" text={moveText} ui={ui} onUi={onUi}><p><b>Tip:</b> if they say no, thank them and ask them to tell you about remote jobs later.</p></Letter>
  </>;
  if (answer.about === "manager") return <>
    <p>Ask for a short talk first, and share the details there:</p>
    <Letter subject="Can we talk about my next step?" text={managerText} ui={ui} onUi={onUi}><p><b>Tip:</b> bring one example of work you're proud of, and one thing you'd like to own next.</p></Letter>
  </>;
  if (answer.about === "proof") return <>
    <p>A real recruiter won't mind this. Here's a polite reply:</p>
    <Letter subject="Re: Job opportunity" text={proofText} ui={ui} onUi={onUi}><p><b>Tip:</b> if they push you, ask for money or don't answer the questions, stop replying.</p></Letter>
  </>;
  const job = jobs.find(j => j.id === answer.job?.id);
  if (!job) return <p>I can't find this job in your applications any more.</p>;
  const days = answer.days ?? 0, met = job.status === "interviewing", ago = `${days} ${days === 1 ? "day" : "days"}`;
  if (!openStages.includes(job.status)) return <p>You don't need to follow up with <b>{job.company}</b>. {job.status === "offer" ? "They have already sent you an offer." : "This application is already closed."}</p>;
  const wait = days < followUpAfter;
  const text = answer.short ? `Hello,\n\nIs there any update on my ${job.title} ${met ? "interview" : "application"}? I'm still very interested.\n\nThank you,\nAlex Morgan`
    : met ? `Hello,\n\nThank you for speaking with me about the ${job.title} role. I'm still very interested. Is there any update on the next step?\n\nIf you need anything else from me, please tell me.\n\nThank you,\nAlex Morgan`
    : `Hello,\n\nI applied for the ${job.title} role ${daysSince(job.appliedDate)} days ago, and I'm still very interested. Is there any update you can share?\n\nIf you need anything else from me, please tell me.\n\nThank you,\nAlex Morgan`;
  return <>
    <div className="ac-verdict">
      <span className="ac-verdict-icon">{wait ? <Clock size={22} aria-hidden="true" /> : <Send size={21} aria-hidden="true" />}</span>
      <div><h4>{wait ? "Wait a few more days" : answer.short ? "Here's a shorter message" : "Yes, send a short message"}</h4><p>{job.title}, {job.company}</p></div>
      <p>{days ? wait ? `Only ${ago}` : `${ago}, no reply` : "Today"}</p>
    </div>
    {wait ? <>
      <p>Most companies need about a week to reply. If you still hear nothing in {followUpAfter - days} {followUpAfter - days === 1 ? "day" : "days"}, ask me again and I'll write the message.</p>
      <div className="ac-actions"><Handoff to={paths.applications} state={{ job: answer.job, reminder: true }}>Set a reminder</Handoff></div>
    </> : <Letter subject={`${job.title} ${met ? "interview" : "application"}`} text={text} ui={ui} onUi={onUi}>
      <p><b>Send it to:</b> {job.contactEmail || (job.contact ? `${job.contact}. You haven't saved an email for them yet.` : "the recruiter, or reply to the email that confirmed your application. You haven't saved a contact for this job.")}</p>
      <p><b>My advice:</b> send it once, then wait a week.</p>
    </Letter>}
  </>;
}
function WhichJob({ answer, jobs, onAsk, busy }: CardProps) {
  const quiet = answer.about === "follow-up";
  const list = jobs.filter(j => openStages.includes(j.status) && (!quiet || quietDays(j) >= followUpAfter)).sort((a, b) => quiet ? quietDays(b) - quietDays(a) : 0).slice(0, 4);
  if (quiet && !list.length) return <p>None of your applications need a follow-up yet. They are all less than a week old.</p>;
  return <><p>{quiet ? "These have been quiet the longest. Which one do you want to follow up on?" : "Which job do you mean?"}</p><Choices label="Choose a job" disabled={busy} options={list.map(j => `${j.company}, ${j.title}`)} onPick={v => onAsk(quiet ? `Should I follow up with ${v}?` : answer.about === "tailor" ? `Customize my resume for ${v}` : `Am I a good fit for ${v}?`)} /></>;
}

/* ---------- Which card for which answer ---------- */
export function AnswerCard(p: CardProps) {
  switch (p.answer.kind) {
    case "fit": return <Fit {...p} />;
    case "rewrite": return <Rewrite {...p} />;
    case "review": return <Review {...p} />;
    case "which-resume": return <><p>You have two resumes. Which one should I use?</p><Choices label="Choose a resume" disabled={p.busy || !!p.reply} value={resumes.find(r => p.reply?.includes(r))} options={[...resumes]} onPick={v => p.onAsk(`Use my ${v}`)} /></>;
    case "which-job": return <WhichJob {...p} />;
    case "tailor": return <Tailor {...p} />;
    case "prepare": return <Prepare {...p} />;
    case "mistake": return <Mistake {...p} />;
    case "lesson": return <Lesson {...p} />;
    case "scam": return <Scam {...p} />;
    case "career": return <Career {...p} />;
    case "compare": return <Compare {...p} />;
    case "follow-up": return <FollowUp {...p} />;
    case "off": return <><p>{sourceInfo[p.answer.off ?? "profile"].label} is turned off, so I can't use it to answer this.</p><div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" onClick={p.onSources}><Settings2 size={15} /> Review what ResKit AI can use</button></div></>;
    case "error": {
      const again = (p.answer.tries ?? 1) > 1;
      return <>
        <div className="ac-verdict" data-tone="blue" role="alert">
          <span className="ac-verdict-icon"><WifiOff size={21} aria-hidden="true" /></span>
          <div><h4>{again ? "It's still not working" : "The answer didn't arrive"}</h4><p>{again ? "The problem may be on our side" : "Your internet may have dropped"}</p></div>
        </div>
        <p>{again ? "Your message is saved in this chat. Try again now, or come back in a few minutes." : "Your message is saved. Check your internet, then try again."}</p>
        <div className="ac-actions"><button type="button" className="ac-btn" data-kind="main" onClick={p.onRetry}><RefreshCw size={15} aria-hidden="true" /> Try again</button><button type="button" className="ac-btn" onClick={p.onEdit}><Pencil size={14} aria-hidden="true" /> Edit my message</button></div>
      </>;
    }
    default: return null;
  }
}

/* ---------- Used line, web sources and memory line ---------- */
const usedIcons: Record<SourceId | "memory" | "file", typeof FileText> = { profile: UserRound, resumes: FileText, applications: BriefcaseBusiness, practice: Target, mail: Mail, memory: Bookmark, file: BookOpenText };
export function UsedLine({ items }: { items: UsedItem[] }) {
  if (!items.length) return null;
  return <div className="ac-used"><span>Used:</span><ul>{items.map(u => { const I = usedIcons[u.source]; return <li key={u.source + u.label}><I size={14} aria-hidden="true" />{u.label}</li>; })}</ul><Tip label={items.some(u => u.source === "resumes") ? "Wrong one? Type \"use my Full Stack Resume\"" : "Wrong one? Tell me which to use"}><button type="button" aria-label="How to correct what was used"><CircleHelp size={15} /></button></Tip></div>;
}
export function WebLine({ answer }: { answer: Answer }) {
  if (!answer.web?.length) return null;
  return <p className="ac-web"><Globe size={15} aria-hidden="true" /><span>Searched the web:</span>{answer.web.map(w => <b key={w.site} title={w.title}>{w.site}</b>)}</p>;
}
/* ---------- Memory: what was saved, and what it changes ---------- */
export function MemoryCard({ text, saved, busy, onUndo, onSave, onOpen, onAsk }: { text: string; saved: boolean; busy: boolean; onUndo: () => void; onSave: () => void; onOpen: () => void; onAsk: (text: string) => void }) {
  const move = /relocate/i.test(text);
  const changes = move ? [["Jobs you can do without moving come first", "When I compare your offers or applications"], ["I'll tell you when a job needs a move", "Before you spend time on it"]] : [["I'll use this in every new chat", "You don't need to tell me again"]];
  return <>
    <div className="ac-verdict" data-tone={saved ? undefined : "grey"} role="status">
      <span className="ac-verdict-icon"><Bookmark size={21} aria-hidden="true" /></span>
      <div><h4>{saved ? "I'll remember this" : "I won't remember this"}</h4><p>{text}</p></div>
      <button type="button" className="ac-btn" onClick={saved ? onUndo : onSave}>{saved ? <><RotateCcw size={14} aria-hidden="true" /> Undo</> : "Save again"}</button>
    </div>
    {saved ? <>
      <div><p><b>What changes:</b></p><ul className="ac-reqs">{changes.map(([name, why]) => <li key={name}><span className="ac-req-mark" aria-hidden="true"><Check size={15} /></span><div><strong>{name}</strong><small>{why}</small></div></li>)}</ul></div>
      <div className="ac-actions">{move && <button type="button" className="ac-btn" data-kind="main" disabled={busy} onClick={() => onAsk("Which of my applications don't need a move?")}>Show jobs that suit me<ArrowRight size={15} aria-hidden="true" /></button>}<button type="button" className="ac-btn" onClick={onOpen}>See everything I remember</button></div>
    </> : <p>It's removed from memory, and I won't use it in other chats.</p>}
  </>;
}
