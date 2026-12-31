import { useState } from "react";
import { ArrowRight, Briefcase, Building2, ChartNoAxesColumn, Check, Code, ConciergeBell, GraduationCap, HardHat, HeartPulse, Megaphone, Sparkles, UsersRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { fieldOf, industries, monogram, ownRole, roleFields, roles } from "../../explore-data";
import type { Pick } from "../../explore.types";
import type { Level } from "../../studio.types";
import { Character } from "../studio/Character";
import { Choice } from "../studio/StudioParts";
import { SkillTests, TestPage } from "./SkillTests";
import "./explore.css";

const stages: { id: Level; label: string }[] = [{ id: "easy", label: "First job" }, { id: "medium", label: "Some years" }, { id: "hard", label: "Senior" }];
const fieldIcons: Record<string, LucideIcon> = { tech: Code, data: ChartNoAxesColumn, business: UsersRound, sales: Megaphone, care: HeartPulse, service: ConciergeBell, teach: GraduationCap, trade: HardHat };
const companyNames = industries.flatMap(item => item.companies);
const starters = ["Staff Nurse", "Software Engineer", "Chef", "Accountant"];
const roleNamed = (name: string) => roles.find(role => role.name.toLowerCase() === name.trim().toLowerCase()) ?? ownRole(name.trim());

/** One page: say your job, or browse jobs by field, companies by industry, and skill tests. */
export function Explore({ pick, onPick, onTry }: { pick: Pick; onPick: (pick: Pick) => void; onTry: (pick: Pick) => void }) {
  const [fieldId, setFieldId] = useState(pick.role && pick.role.field !== "own" ? pick.role.field : "care");
  const [title, setTitle] = useState(pick.role?.name ?? "");
  const [place, setPlace] = useState(pick.company);
  const [testId, setTestId] = useState<string>();
  const field = roleFields.find(item => item.id === fieldId) ?? roleFields[0];
  const inField = roles.filter(role => role.field === field.id);
  const heard = title.trim() ? roleNamed(title) : undefined;
  const { role, company } = pick;
  const host = role && fieldOf(role);

  if (testId) return <div className="exp"><TestPage id={testId} onBack={() => setTestId(undefined)} /></div>;

  function chooseRole(next: NonNullable<Pick["role"]>) {
    setTitle(next.name);
    onPick({ ...pick, role: next, level: next.name.endsWith("Intern") ? "easy" : pick.level });
  }
  function chooseCompany(name: string) { setPlace(name); onPick({ ...pick, company: name }); }
  function start() {
    if (!heard) return;
    const next: Pick = { ...pick, role: heard, company: place.trim(), level: heard.name.endsWith("Intern") ? "easy" : pick.level };
    onPick(next);
    onTry(next);
  }

  return (
    <div className="exp">
      <section className="exp-hero" aria-labelledby="exp-title" data-design-id="exp-hero" data-design-name="Start an interview">
        <div className="exp-say">
          <h2 id="exp-title">Practise the interview before the interview</h2>
          <form onSubmit={event => { event.preventDefault(); start(); }}>
            <label><Briefcase size={19} aria-hidden="true" /><span>Job title<input list="exp-roles" value={title} onChange={event => setTitle(event.target.value)} placeholder="Any job" maxLength={48} required /></span></label>
            <label><Building2 size={19} aria-hidden="true" /><span>Company<input list="exp-firms" value={place} onChange={event => setPlace(event.target.value)} placeholder="Optional" maxLength={48} /></span></label>
            <button type="submit">Set up <ArrowRight size={17} aria-hidden="true" /></button>
            <datalist id="exp-roles">{roles.map(item => <option key={item.name} value={item.name} />)}</datalist>
            <datalist id="exp-firms">{companyNames.map(name => <option key={name} value={name} />)}</datalist>
          </form>
          <p className="exp-try">Try {starters.map(name => <button key={name} type="button" onClick={() => setTitle(name)}>{name}</button>)}</p>
        </div>
        <div className="exp-crew">
          <p>“{heard ? heard.question : "Tell me about the job you want."}”</p>
          <Character look="elena" bare /><Character look="arjun" bare /><Character look="zara" action="speaking" bare />
        </div>
      </section>

      <section aria-labelledby="exp-jobs" data-design-id="exp-jobs" data-design-name="Jobs by field">
        <h2 id="exp-jobs" className="exp-title">Find your job</h2>
        <div className="exp-desk" data-tone={field.tone}>
          <div className="exp-rail" role="group" aria-label="Field">
            {roleFields.map(item => { const Icon = fieldIcons[item.id]; return <button key={item.id} type="button" data-tone={item.tone} aria-pressed={item.id === field.id} onClick={() => setFieldId(item.id)}><Icon size={19} aria-hidden="true" />{item.label}</button>; })}
          </div>
          <div className="exp-jobs">
            <ul>{inField.map(item => { const on = item.name === role?.name; return <li key={item.name}><button type="button" aria-pressed={on} onClick={() => chooseRole(item)}><span><strong>{item.name}</strong>{item.tests.join(", ")}</span><i aria-hidden="true">{on ? <Check size={17} strokeWidth={3} /> : <ArrowRight size={17} />}</i></button></li>; })}</ul>
            <aside><p><span>{field.host} might ask</span>“{(role?.field === field.id ? role : inField[0]).question}”</p><Character key={field.id} look={field.look} action="listening" bare /></aside>
          </div>
        </div>
      </section>

      <SkillTests onOpen={setTestId} />

      <section aria-labelledby="exp-places" data-design-id="exp-companies" data-design-name="Companies by industry">
        <h2 id="exp-places" className="exp-title">Going somewhere specific?</h2>
        <div className="exp-places">{industries.map(item => <section key={item.id} data-tone={item.tone} aria-labelledby={`exp-in-${item.id}`}>
          <h3 id={`exp-in-${item.id}`}>{item.label}</h3>
          <ul>{item.companies.map(name => { const on = name === company; return <li key={name}><button type="button" aria-pressed={on} onClick={() => chooseCompany(on ? "" : name)}><i aria-hidden="true">{on ? <Check size={14} strokeWidth={3.5} /> : monogram(name)}</i>{name}</button></li>; })}</ul>
        </section>)}</div>
        <p className="exp-note">ResKit isn't linked to these companies. We write our own questions, and don't claim to know theirs.</p>
      </section>

      {(role || company) && (
        <aside className="exp-bar" aria-label="Your interview" data-design-id="exp-bar" data-design-name="Chosen interview">
          {role && host ? <>
            <span className="exp-host"><Character key={host.look} look={host.look} bare /></span>
            <p><strong>{role.name}{company && ` at ${company}`}</strong><span>{role.field === "own" ? "Questions that fit any job" : host.label}</span></p>
            <Choice label="Your experience" value={pick.level} onChange={level => onPick({ ...pick, level })} options={stages} />
            <button type="button" className="st-primary" onClick={() => onTry(pick)}>Set up this interview <ArrowRight size={16} aria-hidden="true" /></button>
          </> : <>
            <span className="exp-host"><Sparkles size={24} aria-hidden="true" /></span>
            <p><strong>{company}</strong><span>Now choose the job you want there.</span></p>
            <button type="button" className="st-primary" onClick={() => document.getElementById("exp-jobs")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Choose a job <ArrowRight size={16} aria-hidden="true" /></button>
          </>}
        </aside>
      )}
    </div>
  );
}
